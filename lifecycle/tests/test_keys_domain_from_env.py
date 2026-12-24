"""A custom SECURAX_DOMAIN set only in .env reaches the keys door, so its own pages are not refused."""
import threading
import urllib.request

from governance import keys_door, tls


def test_a_domain_set_only_in_dotenv_reaches_the_door(tmp_path, monkeypatch):
    env = tmp_path / ".env"
    env.write_text("SECURAX_DOMAIN=home.example\n")
    monkeypatch.delenv("SECURAX_DOMAIN", raising=False)
    monkeypatch.setattr(tls, "ENVF", env)
    monkeypatch.setenv("SECURAX_KEYSTORE", str(tmp_path / "keys.sealed"))
    srv = keys_door.make_server(port=0, env_file=env, apply=None)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    try:
        req = urllib.request.Request(f"http://127.0.0.1:{srv.server_port}/keys", method="OPTIONS",
                                     headers={"Origin": "https://hub.home.example"})
        with urllib.request.urlopen(req, timeout=5) as r:
            assert r.status == 204
            assert r.headers["Access-Control-Allow-Origin"] == "https://hub.home.example"
    finally:
        srv.shutdown()
        srv.server_close()
