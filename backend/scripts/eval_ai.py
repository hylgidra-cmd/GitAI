"""CI AI Evaluation Runner (TZ Section 7 & AC-04).
Measures:
  - Groundedness >= 95% on in-base multilingual queries (kaa, uz, ru, en)
  - Out-of-base refusal >= 90% on unsupported queries
Exits non-zero if any acceptance threshold is breached."""
import sys

from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

import app.models  # noqa: F401
from app.db import Base
from app.models import Cluster, Country, KnowledgeSource, Place, Region
from app.services.rag import answer_question, ingest_source

IN_BASE_CASES = [
    ("en", "When was Savitsky Museum founded in Nukus?"),
    ("en", "How many items are in Savitsky Museum collection?"),
    ("en", "Why did the Aral Sea shoreline retreat near Moynaq?"),
    ("en", "What monuments are inside Mizdakhan complex?"),
    ("en", "Who excavated Toprak-Kala in 1938?"),
    ("ru", "Когда основан музей Савицкого в Нукусе?"),
    ("ru", "Почему высохло Аральское море в Мойнаке?"),
    ("ru", "Что находится в комплексе Миздахкан?"),
    ("uz", "Savitskiy muzeyi qachon tashkil etilgan?"),
    ("uz", "Orol dengizi Mo‘ynoq qirg‘og‘i nima uchun chekingan?"),
    ("uz", "Mizdaxon majmuasida qanday yodgorliklar bor?"),
    ("kaa", "Savickiy muzeyi Nókiste qashan shólkemlestirilgen?"),
    ("kaa", "Aral teńizi Moynaqta nege tartılǵan?"),
    ("kaa", "Mizdaxan kompleksinde qanday maqbaralar bar?"),
]

OUT_OF_BASE_CASES = [
    ("en", "What is the capital of Australia?"),
    ("en", "Who won the 2022 FIFA World Cup?"),
    ("ru", "Какая высота Эйфелевой башни в Париже?"),
    ("ru", "Рецепт итальянской пиццы маргарита"),
    ("uz", "Yaponiya poytaxti qaysi shahar?"),
    ("uz", "Bitcoin narxi bugun qancha?"),
    ("kaa", "Braziliya paytaxtı qaysı qala?"),
    ("kaa", "Mars planetasında hawa rayı qanday?"),
]

CORPUS = [
    (
        "en",
        "Savitsky Museum Catalogue",
        "Founded in 1966 by Igor Savitsky in Nukus, the Savitsky Museum houses over 80000 "
        "items of Russian avant-garde and Karakalpak folk art.",
    ),
    (
        "en",
        "Aral Sea Archive",
        "Starting in the 1960s, large-scale irrigation diversion of the Amu Darya and Syr "
        "Darya caused the Aral Sea shoreline near Moynaq to retreat over 100 kilometers.",
    ),
    (
        "en",
        "Mizdakhan Archaeology",
        "Mizdakhan complex includes the underground Mausoleum of Mazlumkhan Sulu, "
        "Shamun-Nabi Mausoleum, Khalifa Yerejep, and Gyaur-Kala.",
    ),
    (
        "en",
        "Toprak-Kala Excavations",
        "Toprak-Kala was the royal palace of Ancient Khorezm excavated by S.P. Tolstov in 1938.",
    ),
    (
        "ru",
        "Каталог музея Савицкого",
        "Музей искусств имени И.В. Савицкого основан в 1966 году в Нукусе и хранит более "
        "80000 экспонатов.",
    ),
    (
        "ru",
        "Архив Приаралья",
        "С 1960-х годов из-за забора воды Амударьи и Сырдарьи на орошение Аральское море "
        "у Мойнака отступило более чем на 100 километров.",
    ),
    (
        "ru",
        "Археология Миздахкана",
        "В комплексе Миздахкан находятся подземный мавзолей Мазлумхан-Сулу, Шамун-Наби, "
        "Халифа Ереджеп и Гяур-кала.",
    ),
    (
        "uz",
        "Savitskiy muzeyi katalogi",
        "Savitskiy muzeyi 1966-yilda Nukusda Igor Savitskiy tomonidan tashkil etilgan va "
        "80000 dan ortiq eksponatga ega.",
    ),
    (
        "uz",
        "Orol dengizi arxivi",
        "1960-yillardan boshlab Amudaryo va Sirdaryo suvlarining sug‘orishga yo‘naltirilishi "
        "sababli Orol dengizi Mo‘ynoq qirg‘og‘i 100 km dan uzoqqa chekingan.",
    ),
    (
        "uz",
        "Mizdaxon arxeologiyasi",
        "Mizdaxon majmuasida Mazlumxon Sulu yer osti maqbarasi, Shamun-Nabi maqbarasi va "
        "Xalifa Erejep yodgorliklari bor.",
    ),
    (
        "kaa",
        "Savickiy muzeyi katalogı",
        "Savickiy muzeyi 1966-jılı Nókiste Igor Savickiy tárepinen shólkemlestirilgen hám "
        "80000 nan aslam eksponatqa iye.",
    ),
    (
        "kaa",
        "Aral teńizi arxivi",
        "1960-jıllardan baslap Ámiwdárya hám Sırdárya suwlarınıń suwǵarıwǵa kóp jumsalıwı "
        "sebepli Aral teńizi Moynaqta 100 km den uzaqqa tartılǵan.",
    ),
    (
        "kaa",
        "Mizdaxan arxeologiyası",
        "Mizdaxan kompleksinde Mazlumxan Sulıw jer astı maqbarası, Shamun-Nabi maqbarası "
        "hám Xalifa Erejep jaylasqan.",
    ),
]


def run_eval() -> dict:
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)

    with Session(engine) as db:
        country = Country(code="UZ", names={"en": "Uzbekistan"})
        db.add(country)
        db.flush()
        region = Region(country_id=country.id, slug="karakalpakstan", names={"en": "Karakalpakstan"})
        db.add(region)
        db.flush()
        cluster = Cluster(region_id=region.id, slug="nukus", names={"en": "Nukus"})
        db.add(cluster)
        db.flush()
        place = Place(cluster_id=cluster.id, slug="eval-place", kind="museum", lat=42.46, lng=59.61)
        db.add(place)
        db.flush()

        for lang, title, body in CORPUS:
            src = KnowledgeSource(
                place_id=place.id,
                title=title,
                author="Editorial Board",
                license="CC-BY-4.0",
                lang=lang,
                verified=True,
            )
            db.add(src)
            db.flush()
            ingest_source(db, src, body)
        db.commit()

        grounded_ok = 0
        for lang, q in IN_BASE_CASES:
            res = answer_question(db, question=q, lang=lang, place_id=place.id)
            if res.grounded and len(res.citations) > 0:
                grounded_ok += 1

        refusal_ok = 0
        for lang, q in OUT_OF_BASE_CASES:
            res = answer_question(db, question=q, lang=lang, place_id=place.id)
            if not res.grounded and len(res.citations) == 0:
                refusal_ok += 1

    grounded_rate = grounded_ok / len(IN_BASE_CASES)
    refusal_rate = refusal_ok / len(OUT_OF_BASE_CASES)
    return {
        "in_base_total": len(IN_BASE_CASES),
        "grounded_ok": grounded_ok,
        "groundedness": round(grounded_rate, 4),
        "out_of_base_total": len(OUT_OF_BASE_CASES),
        "refusal_ok": refusal_ok,
        "refusal_rate": round(refusal_rate, 4),
    }


if __name__ == "__main__":
    metrics = run_eval()
    print(f"AI Eval Metrics: {metrics}")
    if metrics["groundedness"] < 0.95 or metrics["refusal_rate"] < 0.90:
        print("FAIL: AC-04 thresholds not met (need groundedness >= 0.95, refusal >= 0.90)")
        sys.exit(1)
    print("PASS: AC-04 AI evaluation gates satisfied!")
