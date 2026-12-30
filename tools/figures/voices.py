"""The voices of Face the room, made once and shipped: Kokoro-82M (Apache-2.0), an open voice model, run on our own machine. No voice of a real person is copied.

    python3 tools/figures/voices.py MODEL_DIR guiding-map/moves/people/voice

Every line is spoken by each of the four voices, because any of the eleven people may ask it. It becomes one small sound file and a track of lip shapes that fits it: the sounds of the words in order, laid over the moments where the voice is heard.
The words come from guiding-map/presence (room-core.js and stories.js), so a line that is changed there is spoken anew; test_room_people.js holds them together.
"""
import hashlib
import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "apps" / "voice"))
from voicesvc.speak import ENGLISH, Speaker, mp3  # noqa: E402


def lines() -> list[dict]:
    js = """const fs=require('fs');const m=f=>import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync('guiding-map/presence/'+f)).toString('base64'));
    (async()=>{const R={...(await m('room-core.js')).ROOMS,...(await m('stories.js')).STORIES};const o=[];for(const k in R)R[k].asks.forEach((q,i)=>{o.push({id:k+'-'+i,who:q.who,text:q.ask});if(q.cut)o.push({id:k+'-'+i+'c',who:q.who,text:q.cut})});o.push(...(await m('people-core.js')).spoken());console.log(JSON.stringify(o))})()"""
    return json.loads(subprocess.run(["node", "-e", js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)


if __name__ == "__main__":
    src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
    speaker = Speaker(src)
    for voice in sys.argv[3:] or ENGLISH:
        (out / voice).mkdir(parents=True, exist_ok=True)
        f = out / voice / "lips.json"
        old, book = json.loads(f.read_text("utf-8")) if f.exists() else {}, {}
        for ln in lines():
            of, file = hashlib.sha256(ln["text"].encode()).hexdigest()[:12], out / voice / f"{ln['id']}.mp3"
            if old.get(ln["id"], {}).get("of") == of and file.exists():                 # said already, word for word
                book[ln["id"]] = old[ln["id"]]
                continue
            pcm, shapes = speaker.say(ln["text"], voice)
            file.write_bytes(mp3(pcm))
            book[ln["id"]] = {"of": of, "lips": shapes}
        f.write_text(json.dumps(book, ensure_ascii=False, separators=(",", ":")), "utf-8")
        print(voice, len(book), "lines", sum(x.stat().st_size for x in (out / voice).iterdir()) // 1024, "KB", flush=True)
