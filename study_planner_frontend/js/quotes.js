const quotes = [
    "Push yourself, because no one else will do it for you.",
    "Success doesn’t come from what you do occasionally.",
    "Wake up with determination. Go to bed with satisfaction.",
    "Small progress is still progress.",
    "Study now, shine later.",
    "Consistency is more important than perfection."
];

document.getElementById("quoteText").textContent =
    quotes[Math.floor(Math.random() * quotes.length)];
