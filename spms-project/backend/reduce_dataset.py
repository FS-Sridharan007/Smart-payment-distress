import os
import random
import shutil

# CHANGE THIS to your real dataset location
source_path = r"D:\RDD_SPLIT"

# where the reduced dataset will be created
target_path = r"D:\RDD_SPLIT_SMALL"

train_size = 3000
val_size = 500
test_size = 300


def reduce_split(split, size):

    src_img = os.path.join(source_path, split, "images")
    src_lbl = os.path.join(source_path, split, "labels")

    print("Checking:", src_img)

    if not os.path.exists(src_img):
        print("Path NOT FOUND:", src_img)
        return

    dst_img = os.path.join(target_path, split, "images")
    dst_lbl = os.path.join(target_path, split, "labels")

    os.makedirs(dst_img, exist_ok=True)
    os.makedirs(dst_lbl, exist_ok=True)

    images = os.listdir(src_img)

    print(f"{split} images found:", len(images))

    selected = random.sample(images, min(size, len(images)))

    for img in selected:

        label = img.replace(".jpg", ".txt")

        shutil.copy(os.path.join(src_img, img), dst_img)

        label_path = os.path.join(src_lbl, label)

        if os.path.exists(label_path):
            shutil.copy(label_path, dst_lbl)

    print(f"{split} reduction completed\n")


reduce_split("train", train_size)
reduce_split("val", val_size)
reduce_split("test", test_size)

print("Dataset reduction finished")