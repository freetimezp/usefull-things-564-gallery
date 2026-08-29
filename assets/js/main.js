gsap.registerPlugin(ScrambleTextPlugin);

const ASCII_CHARS = " .:-=+*#%@";
const SCRAMBLE_CHARS = "#%@=+*";
const COLUMNS = 25;
const ROWS = 22;

function generateAscii(image) {
    const imageRatio = image.naturalWidth / image.naturalHeight;
    const frameRatio = 4 / 5;
    let cropX = 0;
    let cropY = 0;
    let cropWidth = image.naturalWidth;
    let cropHeight = image.naturalHeight;

    if (imageRatio > frameRatio) {
        cropWidth = image.naturalHeight * frameRatio;
        cropX = (image.naturalWidth - cropWidth) / 2;
    } else {
        cropHeight = image.naturalWidth / frameRatio;
        cropY = (image.naturalHeight - cropHeight) / 2;
    }

    const canvas = document.createElement("canvas");
    canvas.width = COLUMNS;
    canvas.height = ROWS;

    const context = canvas.getContext("2d");
    context.drawImage(
        image,
        cropX,
        cropY,
        cropWidth,
        cropHeight,
        0,
        0,
        COLUMNS,
        ROWS,
    );

    const { data } = context.getImageData(0, 0, COLUMNS, ROWS);
    const chars = [];

    for (let i = 0; i < COLUMNS * ROWS; i++) {
        const pixel = i * 4;
        const brightness =
            (data[pixel] + data[pixel + 1] + data[pixel + 2]) / 3 / 255;
        const charIndex = Math.round(
            (1 - brightness) * (ASCII_CHARS.length - 1),
        );
        chars.push(ASCII_CHARS[charIndex]);
    }

    return chars;
}

function animateTile(image, delay) {
    const ascii = document.createElement("div");
    ascii.className = "ascii";

    const cells = generateAscii(image).map((char) => {
        const span = document.createElement("span");
        span.dataset.char = char;
        ascii.appendChild(span);
        return span;
    });

    image.parentElement.appendChild(ascii);

    gsap.to(cells, {
        delay,
        duration: 1,
        scrambleText: (index, span) => ({
            text: span.dataset.char,
            chars: SCRAMBLE_CHARS,
            speed: 1,
            tweenLength: false,
        }),
        stagger: { each: 0.003, from: "random" },
        onComplete: () =>
            gsap.to(ascii, {
                autoAlpha: 0,
                duration: 0.6,
                delay: 0.4,
            }),
    });
}

document.querySelectorAll(".tile img").forEach((image, index) => {
    image.decode().then(() => animateTile(image, index * 0.15));
});
