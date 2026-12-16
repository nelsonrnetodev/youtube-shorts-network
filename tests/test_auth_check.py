from core.youtube import auth


def test_check_reports_missing_ok_and_mismatch(monkeypatch):
    ch = "ch07-maps"
    monkeypatch.delenv(auth.env_name(ch), raising=False)
    assert auth.check(ch, "UCx")[0] == "missing"
    monkeypatch.setenv(auth.env_name(ch), "dummy")
    tok = lambda c: "access"  # noqa: E731
    assert auth.check(ch, "UCx", token_for=tok, who=lambda t: ["UCx"]) == ("ok", "UCx")
    status, detail = auth.check(ch, "UCx", token_for=tok, who=lambda t: ["UCother"])
    assert status == "mismatch" and "UCother" in detail and "dummy" not in detail


def test_whoami_reads_channel_ids():
    assert auth.whoami("t", get=lambda u: {"items": [{"id": "UCa"}]}) == ["UCa"]


def test_every_channel_has_a_recorded_youtube_id():
    import yaml
    from core.channels.channel_config import channel_dirs
    for d in channel_dirs():
        yt = yaml.safe_load((d / "brand" / "brand.yaml").read_text())["youtube"]
        assert yt["channel_id"].startswith("UC") and len(yt["channel_id"]) == 24
