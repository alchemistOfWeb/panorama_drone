import asyncio
from pathlib import Path

from app.api.ws import broadcast

from app.services.panorama_stitching import (
    stitch_images,
)

TEST_IMAGES_DIR = Path(
    'app/services/test'
)

OUTPUT_DIR = Path(
    'app/static/panoramas'
)

OUTPUT_DIR.mkdir(
    parents=True,
    exist_ok=True,
)


async def execute_mission(
    mission_id: str,
):
    await broadcast({
        'type': 'mission_started',
        'missionId': mission_id,
    })

    await asyncio.sleep(5)

    panorama_path = (
        OUTPUT_DIR / f'{mission_id}.jpg'
    )

    stitch_images(
        input_dir=TEST_IMAGES_DIR,
        output_path=panorama_path,
    )

    await broadcast({
        'type': 'mission_completed',
        'missionId': mission_id,
        'panoramaUrl':
            f'/static/panoramas/{mission_id}.jpg',
    })