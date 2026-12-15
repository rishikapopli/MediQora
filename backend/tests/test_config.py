from mediqora.config import parse_value


def test_env_values_ignore_trailing_comments_but_keep_quoted_text():
    assert parse_value("587                # 587 = STARTTLS, 465 = TLS") == "587"
    assert parse_value('"MediQora <a@example.com>"   # must be verified') == "MediQora <a@example.com>"
    assert parse_value("plain-key") == "plain-key"
    assert parse_value("'with # hash'") == "with # hash"
    assert parse_value("") == ""
