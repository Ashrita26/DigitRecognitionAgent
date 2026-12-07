
import tensorflow as tf
from tensorflow.keras import layers, models


def build_lenet():

    model = models.Sequential([

        # Input layer
        layers.Input(shape=(32, 32, 1)),

        # C1: Convolution layer
        layers.Conv2D(
            6,
            kernel_size=(5, 5),
            activation="tanh",
            padding="valid"
        ),

        # S2: Average pooling
        layers.AveragePooling2D(
            pool_size=(2, 2),
            strides=2
        ),

        # C3: Convolution layer
        layers.Conv2D(
            16,
            kernel_size=(5, 5),
            activation="tanh",
            padding="valid"
        ),

        # S4: Average pooling
        layers.AveragePooling2D(
            pool_size=(2, 2),
            strides=2
        ),

        # C5: Convolution layer
        layers.Conv2D(
            120,
            kernel_size=(5, 5),
            activation="tanh",
            padding="valid"
        ),

        # Flatten
        layers.Flatten(),

        # F6: Fully connected
        layers.Dense(84, activation="tanh"),

        # Output: 10 digits
        layers.Dense(10, activation="softmax")
    ])

    return model


# Run architecture test
if __name__ == "__main__":

    model = build_lenet()

    model.summary()
