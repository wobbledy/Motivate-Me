//The original quote and song APIs (goprogram.ai and Napster) shut down; these are free and need no key.
//Quotable only serves motivational quotes; DummyJSON is a general backup if Quotable is down.
var requestQuote = "https://api.quotable.kurokeita.dev/api/quotes/random?tags=Motivational%7CInspirational";
var backupQuote = "https://dummyjson.com/quotes/random";
var requestSong = "https://itunes.apple.com/search?term=inspirational&media=music&entity=song&limit=25";
var quoteCache = [];
var authorCache = [];
var trackCache = [];
var artistCache = [];
var previewURLCache = [];

//Calls the API to get a random quote when the Motive Me button is pressed
function generateQuote(event) {
    event.preventDefault();
    setLoading(true);

    fetch(requestQuote)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            displayQuote(data.quote.content, data.quote.author.name);
        })
        .catch(getBackupQuote)

    getSong();
}

//If the main quote API is down, gets a quote from the backup API instead
function getBackupQuote() {

    fetch(backupQuote)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            displayQuote(data.quote, data.author);
        })
        .catch(function () {
            setLoading(false);
            document.getElementById("quote").textContent = "Couldn't get a quote right now. Try again in a minute.";
            showBox(document.getElementById("loading_result"));
        })
}

//Changes the button text while a quote is loading so it doesn't look stuck
function setLoading(isLoading) {
    var button = document.querySelector(".submit-btn");
    button.disabled = isLoading;
    button.textContent = isLoading ? "Finding some motivation..." : "Motivate Me!";
}

//Fades a box in each time it gets new content
function showBox(box) {
    box.classList.remove("fade-in");
    void box.offsetWidth;
    box.classList.add("show", "fade-in");
}

//Copies the quote and author so it can be pasted somewhere else
function copyQuote() {
    var quote = document.getElementById("quote").textContent;
    var author = document.getElementById("author").textContent;
    var copyBtn = document.getElementById("copy-btn");

    navigator.clipboard.writeText(quote + " - " + author).then(function () {
        copyBtn.textContent = "Copied!";
        setTimeout(function () {
            copyBtn.textContent = "Copy Quote";
        }, 1500);
    });
}

document.getElementById("copy-btn").addEventListener("click", copyQuote);

//Calls the API to get a list of inspirational songs
function getSong() {

    fetch(requestSong)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            generateSong(data);
        })
}

//Grabs a random song from the API call function
function generateSong(data) {
    var tracks = data.results.filter(function (track) {
        return track.previewUrl;
    });
    var track = tracks[Math.floor(Math.random() * tracks.length)];

    displaySong(track.trackName, track.artistName, track.previewUrl);

}

//Displays the song info on the screen, replacing the last one
function displaySong(trackName, artist, previewURL) {

    document.getElementById("song").textContent = "Song Name: " + trackName;
    document.getElementById("artist").textContent = "Artist: " + artist;

    var preview = document.getElementById("preview");
    preview.src = previewURL;
    preview.hidden = false;
    showBox(document.querySelector(".random-song"));

    storeSong(trackName, artist, previewURL);
}

//Stores the song information into an array
function storeSong(trackName, artist, previewURL) {

    var storedTrackNameArray = JSON.parse(localStorage.getItem("trackCache")) || [];
    var storedArtistArray = JSON.parse(localStorage.getItem("artistCache")) || [];
    var storedPreviewURLArray = JSON.parse(localStorage.getItem("previewURLCache")) || [];
    storedTrackNameArray.push(trackName);
    storedArtistArray.push(artist);
    storedPreviewURLArray.push(previewURL);

    localStorage.setItem("trackCache", JSON.stringify(storedTrackNameArray));
    localStorage.setItem("artistCache", JSON.stringify(storedArtistArray));
    localStorage.setItem("previewURLCache", JSON.stringify(storedPreviewURLArray));
}

//Displays the quote on the screen, replacing the last one
function displayQuote(quote, author) {
    document.getElementById("quote").textContent = "\"" + quote + "\"";
    document.getElementById("author").textContent = author;
    document.getElementById("copy-btn").hidden = false;
    setLoading(false);
    showBox(document.getElementById("loading_result"));

    storeQuote(author, quote);

}

//Stores quotes displayed in local storage as an array
function storeQuote(author, quote) {

    var storedAuthorArray = JSON.parse(localStorage.getItem("authorCache")) || [];
    var storedQuoteArray = JSON.parse(localStorage.getItem("quoteCache")) || [];
    storedAuthorArray.push(author);
    storedQuoteArray.push(quote);

    localStorage.setItem("authorCache", JSON.stringify(storedAuthorArray));
    localStorage.setItem("quoteCache", JSON.stringify(storedQuoteArray));
}

//Checks if there are any quotes saved in local storage
function reloadQuote() {
    if (authorCache === null || quoteCache === null) {
        return;
    }

    var storedAuthorString = localStorage.getItem("authorCache");
    var storedQuoteString = localStorage.getItem("quoteCache");
    var storedAuthorArray = JSON.parse(storedAuthorString);
    var storedQuoteArray = JSON.parse(storedQuoteString);


    console.log(storedAuthorArray[0]);
    console.log(storedQuoteArray[0]);
}
