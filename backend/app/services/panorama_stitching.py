from pathlib import Path

import cv2
import numpy as np


EXTS = {'.jpg', '.jpeg', '.png', '.bmp'}


def read_images(
    folder: Path,
    max_width: int = 1600,
):
    paths = sorted([
        p for p in folder.iterdir()
        if p.suffix.lower() in EXTS
    ])

    images = []

    for p in paths:
        img = cv2.imread(str(p))

        if img is None:
            continue

        if max_width and img.shape[1] > max_width:
            k = max_width / img.shape[1]

            img = cv2.resize(
                img,
                (
                    int(img.shape[1] * k),
                    int(img.shape[0] * k),
                )
            )

        images.append(img)

    return images


def crop_black(img):
    gray = cv2.cvtColor(
        img,
        cv2.COLOR_BGR2GRAY,
    )

    _, th = cv2.threshold(
        gray,
        1,
        255,
        cv2.THRESH_BINARY,
    )

    contours, _ = cv2.findContours(
        th,
        cv2.RETR_EXTERNAL,
        cv2.CHAIN_APPROX_SIMPLE,
    )

    if not contours:
        return img

    x, y, w, h = cv2.boundingRect(
        max(contours, key=cv2.contourArea)
    )

    return img[y:y + h, x:x + w]


def features(img):
    sift = cv2.SIFT_create()

    gray = cv2.cvtColor(
        img,
        cv2.COLOR_BGR2GRAY,
    )

    return sift.detectAndCompute(gray, None)


def homography(img1, img2):
    kp1, des1 = features(img1)
    kp2, des2 = features(img2)

    if des1 is None or des2 is None:
        raise ValueError('No descriptors')

    des1 = np.float32(des1)
    des2 = np.float32(des2)

    flann = cv2.FlannBasedMatcher(
        {'algorithm': 1, 'trees': 5},
        {'checks': 50},
    )

    matches = flann.knnMatch(
        des1,
        des2,
        k=2,
    )

    good = []

    for m, n in matches:
        if m.distance < 0.75 * n.distance:
            good.append(m)

    if len(good) < 4:
        raise ValueError('Not enough matches')

    src = np.float32([
        kp1[m.queryIdx].pt
        for m in good
    ]).reshape(-1, 1, 2)

    dst = np.float32([
        kp2[m.trainIdx].pt
        for m in good
    ]).reshape(-1, 1, 2)

    H, _ = cv2.findHomography(
        src,
        dst,
        cv2.RANSAC,
        5.0,
    )

    if H is None:
        raise ValueError('Homography failed')

    return H


def blend(base, warped):
    g1 = cv2.cvtColor(base, cv2.COLOR_BGR2GRAY)
    g2 = cv2.cvtColor(warped, cv2.COLOR_BGR2GRAY)

    m1 = g1 > 0
    m2 = g2 > 0

    result = np.zeros_like(base)

    result[m1 & ~m2] = base[m1 & ~m2]
    result[m2 & ~m1] = warped[m2 & ~m1]

    result[m1 & m2] = (
        (
            base[m1 & m2].astype(np.float32)
            + warped[m1 & m2].astype(np.float32)
        ) / 2
    ).astype(np.uint8)

    return result


def stitch_pair(base, img):
    H = homography(img, base)

    h1, w1 = base.shape[:2]
    h2, w2 = img.shape[:2]

    corners_base = np.float32([
        [0, 0],
        [w1, 0],
        [w1, h1],
        [0, h1],
    ]).reshape(-1, 1, 2)

    corners_img = np.float32([
        [0, 0],
        [w2, 0],
        [w2, h2],
        [0, h2],
    ]).reshape(-1, 1, 2)

    corners_img = cv2.perspectiveTransform(
        corners_img,
        H,
    )

    corners = np.concatenate(
        (corners_base, corners_img),
        axis=0,
    )

    x_min, y_min = np.int32(
        corners.min(axis=0).ravel()
    )

    x_max, y_max = np.int32(
        corners.max(axis=0).ravel()
    )

    tx = -x_min
    ty = -y_min

    T = np.array([
        [1, 0, tx],
        [0, 1, ty],
        [0, 0, 1],
    ])

    width = x_max - x_min
    height = y_max - y_min

    warped = cv2.warpPerspective(
        img,
        T @ H,
        (width, height),
    )

    canvas = np.zeros(
        (height, width, 3),
        dtype=np.uint8,
    )

    canvas[
        ty:ty + h1,
        tx:tx + w1,
    ] = base

    result = blend(canvas, warped)

    return crop_black(result)


def stitch(images):
    result = images[0]

    for i in range(1, len(images)):
        result = stitch_pair(
            result,
            images[i],
        )

    return result


def stitch_images(
    input_dir: Path,
    output_path: Path,
):
    images = read_images(input_dir)

    if len(images) < 2:
        raise ValueError(
            'Need at least 2 images'
        )

    panorama = stitch(images)

    cv2.imwrite(
        str(output_path),
        panorama,
    )

    return output_path