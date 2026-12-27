"""A fleet of virtual devices against the real sync service (sandbox without people or phones, 2026-12-28). One device, then as many as a large family
or a small team would ever have at once, each with a big life; the service is killed in the middle of saves and started again.
What must hold at every size: nothing the service said it saved is ever lost, every device ends with the same copy, it stays inside its memory
limit, and it is quick again by itself. Each device behaves as the Life OS does: read, merge, save with the version it read, try again when refused."""
import http.client
import json
import os
import pathlib
import random
import re
import signal
import socket
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[3]
TOKEN = "fake-fleet-token"
LIMIT_MB = 128                                          # its mem_limit in docker-compose.yml


class Service:
    def __init__(self, folder):
        with socket.socket() as s:
            s.bind(("127.0.0.1", 0))
            self.port = s.getsockname()[1]
        self.env = {**os.environ, "SYNC_TOKENS": TOKEN, "SYNC_DB_PATH": str(folder / "s.db"), "PYTHONPATH": str(ROOT / "apps/estate-sync"), "SYNC_RATE_LIMIT": "1000000", "SYNC_PEERS": ""}
        self.peak = 0
        self.start()

    def start(self):
        self.p = subprocess.Popen([sys.executable, "-m", "uvicorn", "syncsvc.main:app", "--port", str(self.port), "--log-level", "error"], env=self.env)
        for _ in range(200):
            try:
                urllib.request.urlopen(f"http://127.0.0.1:{self.port}/healthz", timeout=1)
                return
            except OSError:
                time.sleep(.05)
        raise AssertionError("the service did not start")

    def memory(self) -> int:
        try:
            m = re.search(r"VmHWM:\s+(\d+)", pathlib.Path(f"/proc/{self.p.pid}/status").read_text())
            self.peak = max(self.peak, int(m[1]) // 1024 if m else 0)
        except OSError:
            pass
        return self.peak

    def kill(self):
        self.memory()
        self.p.send_signal(signal.SIGKILL)
        self.p.wait(10)


class Device:
    def __init__(self, svc, i, size):
        self.svc, self.i, self.life = svc, i, {f"gm_fake_{i}": "x" * size}
        self.meta, self.slow = {f"gm_fake_{i}": 1}, []

    def call(self, method, body=None):
        r = urllib.request.Request(f"http://127.0.0.1:{self.svc.port}/sync/state?user=me", method=method, data=json.dumps(body).encode() if body else None,
                                   headers={"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json"})
        with urllib.request.urlopen(r, timeout=20) as a:
            return json.loads(a.read())

    def sync(self, until) -> bool:
        """True once the service has said "saved"."""
        while time.monotonic() < until:
            t = time.monotonic()
            try:
                try:
                    now = self.call("GET")
                except urllib.error.HTTPError as e:
                    if e.code != 404:
                        raise
                    now = {"payload": {}, "meta": {}, "version": ""}
                for k, v in now["payload"].items():
                    if now["meta"].get(k, 0) > self.meta.get(k, 0):
                        self.life[k], self.meta[k] = v, now["meta"][k]
                self.call("PUT", {"payload": self.life, "meta": self.meta, "seen": now["version"], "device": str(self.i)})
                self.slow.append(time.monotonic() - t)
                return True
            except (OSError, http.client.HTTPException):      # a reply cut off by the kill counts as "not saved"
                time.sleep(random.uniform(.01, .15))
        return False


@pytest.mark.parametrize("devices,size,rounds,kills", [(1, 200, 5, 1), (24, 12_000, 3, 2)], ids=["bare-minimum", "full-house"])
def test_no_saved_work_is_lost_at_any_size_even_when_the_service_is_killed(tmp_path, devices, size, rounds, kills):
    svc, end = Service(tmp_path), time.monotonic() + 100
    fleet, saved, lock = [Device(svc, i, size) for i in range(devices)], [], threading.Lock()

    def live(d):
        for n in range(rounds):
            k = f"gm_fake_{d.i}_{n}"
            d.life[k], d.meta[k] = f"{d.i}:{n}", int(time.time() * 1000)
            if d.sync(end):
                with lock:
                    saved.append((k, f"{d.i}:{n}"))
    ts = [threading.Thread(target=live, args=(d,)) for d in fleet]
    for t in ts:
        t.start()
    try:
        for _ in range(kills):
            time.sleep(.6)
            svc.kill()
            svc.start()
        for t in ts:
            t.join(110)
        svc.memory()
        assert len(saved) == devices * rounds, f"{devices * rounds - len(saved)} saves never went through"
        there = fleet[0].call("GET")["payload"]
        assert not [k for k, v in saved if there.get(k) != v], "the service said saved, and it was gone"
        for d in fleet:
            assert d.sync(time.monotonic() + 20)
        assert all(d.life == there for d in fleet), "the devices do not agree"
        svc.memory()
        assert svc.peak < LIMIT_MB, f"{svc.peak} MB of {LIMIT_MB}"
        calm = Device(svc, 0, size)
        assert calm.sync(time.monotonic() + 5) and calm.slow[-1] < 3, "still slow after the storm"
        print(f"{devices} devices, {len(saved)} saves, peak {svc.peak} MB")
    finally:
        svc.p.kill()
        svc.p.wait(10)
