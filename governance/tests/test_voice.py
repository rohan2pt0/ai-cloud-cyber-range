"""When the machine's own voice starts by itself (governance/voice.py): with room to spare, and never against the owner's word."""
from governance import voice


def test_it_starts_where_there_is_room_and_nobody_said_no():
    assert voice.wanted({}, 8) and voice.wanted({"VOICE_ON": ""}, 6)
    assert not voice.wanted({}, 4)
    assert voice.wanted({"VOICE_ON": "1"}, 4)
    assert not voice.wanted({"VOICE_ON": "0"}, 64)
