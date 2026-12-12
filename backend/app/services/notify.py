"""Outgoing notifications (email OTP, Telegram Bot API).
Always records into `outbox` for testability/observability; when production credentials
(TELEGRAM_BOT_TOKEN or SMTP_HOST) are configured, delivers via real transports."""
import logging
import smtplib
from dataclasses import dataclass, field
from email.message import EmailMessage

import httpx

from app.core.config import settings

logger = logging.getLogger(__name__)


@dataclass
class Notifier:
    outbox: list[dict] = field(default_factory=list)

    def send_email(self, to: str, subject: str, body: str) -> None:
        record = {"channel": "email", "to": to, "subject": subject, "body": body, "delivered": False}
        if settings.smtp_host:
            try:
                msg = EmailMessage()
                msg["From"] = settings.smtp_from
                msg["To"] = to
                msg["Subject"] = subject
                msg.set_content(body)
                with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=8) as smtp:
                    if settings.smtp_user and settings.smtp_password:
                        smtp.starttls()
                        smtp.login(settings.smtp_user, settings.smtp_password)
                    smtp.send_message(msg)
                record["delivered"] = True
            except Exception as exc:
                logger.warning("SMTP email delivery failed for %s: %s", to, exc)
        self.outbox.append(record)

    def send_telegram(self, chat_id: str, text: str) -> None:
        record = {"channel": "telegram", "to": chat_id, "body": text, "delivered": False}
        token = settings.telegram_bot_token.strip()
        if token and chat_id:
            try:
                resp = httpx.post(
                    f"https://api.telegram.org/bot{token}/sendMessage",
                    json={"chat_id": chat_id, "text": text},
                    timeout=8.0,
                )
                resp.raise_for_status()
                record["delivered"] = True
            except Exception as exc:
                logger.warning("Telegram delivery failed for chat %s: %s", chat_id, exc)
        self.outbox.append(record)


notifier = Notifier()
