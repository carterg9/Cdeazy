//Carter Giesbrecht - 3184975 - Midterm Server

//requires
const express = require("express");
const app = express();
const path = require("path");
const bodyParser = require("body-parser");
const nunjucks = require("nunjucks");
const mongodb = require("mongodb");
const {MONGODB} = require("./credentials");
const { findPackageJSON } = require("module");
const mongoose = require("mongoose");
const Rating = require("./public/models/rating");


const uri = `mongodb+srv://${encodeURIComponent(MONGODB.user)}:${encodeURIComponent(MONGODB.login)}@${MONGODB.cluster}/Albums?retryWrites=true&w=majority`;
const client = new mongodb.MongoClient(uri);

// Connect and watch DB
async function watchDB() {
    await client.connect();
    const col = await client.db("express").collection("reactiveVars");
    return col.watch({fullDocument: "updateLookup"})
}

nunjucks.configure("views", {
    autoescape: true,
    watch: process.env.NODE_ENV !== "production",
    noCache: process.env.NODE_ENV === "production" ? false : true,
    express: app
});

app.use(express.static("public")); //Serving static files from public directory  
app.use(bodyParser.urlencoded({ extended: false })); //body parser middleware

const PORT = 3000; //local host

//Html form
app.get("/", (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang=“en”>
 <head>

    <title>Cdeazy </title>
    <meta charset=“utf-8”>
    <link rel="icon" type="image/png" href="images/favicon.png">
    <link rel="stylesheet" href="style.css">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

 </head>

 <div id ="header"> 
   <img src= "images/Groovy.png" width= "20%" height= "10%" alt=“CDEAZY”>
</div>

<nav>
  <ul>
    <li><a href="/">Home</a></li>
    <li><a href="/music">Music</a></li>
    <li><a href="/about">About</a></li>
  </ul>
</nav>

<style>
    #ratingForm {
        display: none; 
    }
</style>


<body>

        <div id = "MainContent">
        <div id = "SubContent">

        <br>
		<h1>  Welcome to Cdeazy ${req.query.name || ""} </h1>  
        <div class ="FlexContainer">
			<div id="SubContentLeft">
            
			    <h2> The new and upcoming music rating platform!
                <p> Please be patient with development! I'm Still working on it! </p> </h2> 
                
                <h2> Press the button below to download the Cdeazy logo!  <br>
                <a href="/download"><button>Download Cdeazy Logo</button></a>
                </h2>

                <h2> Please enter your name below to be greeted!  
             <form action="/" method="GET">
                    <input type="text" name="name" placeholder="Enter your name">
                   <button type="submit">Submit</button>
              </form>
              </h2>

            </div>
            <div id="SubContentRight">
                <h2> Album of the Month! <br>
                 <button id ="ajaxAppear">Click to see the album of the month!</button>
                 <div id = "album"> </div>
           
                 <div id="ratingForm">
                 <p> Please rate the album of the month below! </p>
                 <form action="/rating" method="POST">
                         <select name="rating" id="rating">
                             <option value="1">1</option>
                             <option value="2">2</option>
                               <option value="3">3</option>
                                <option value="4">4</option>
                                <option value="5">5</option>
                            </select>
                         <button type="submit">Submit Rating</button>
                    </form>
                    </h2>
                </div>
             </div>
            </div>

            <script>
                document.getElementById("ajaxAppear").addEventListener("click", function() {
                    var myAjax = new XMLHttpRequest();
                    myAjax.open("POST", "/album");

                    myAjax.onload = function() {
                        if (myAjax.status === 200) {
                            document.getElementById("album").innerHTML = '<img src="images/jam.png" alt="Album of the Month" width="300" style="border-radius: 20px;  padding: 10px; background-color: #2e6f009d;">';
                            document.getElementById("ajaxAppear").style.display = "none"; // Hide the button after clicking
                            document.getElementById("ratingForm").style.display = "block"; //show rating
                        }
                    };
                    myAjax.send();
                });

            </script>	
    </div>
</body>
    `); // close htmll
});

// getName, and getImage for course hub server
app.get('/api/getName', (req, res) => {
    res.set('Access-Control-Allow-Origin', '*');
    res.json({ name: 'Carter Gs Website' });
});

app.get('/api/getImage', (req, res) => {
    res.set('Access-Control-Allow-Origin', '*');
    res.sendFile(__dirname + '/public/images/john.png');
});

//download logo
app.get('/download', (req, res) => {
    res.download(__dirname + '/public/images/Groovy.png', 'CdeazyLogo.png', (err) => {
    });
});

//displaying album
app.post('/album', (req, res) => {
    res.sendFile(__dirname + '/public/images/jam.png');
});



//show when rating is sent
app.post('/review', async (req, res, next) => { //scrap this
    try {
        const ratingValue = Number(req.body.rating);
        await Rating.create({
            albumName: "A Funk Odyssey",
            rating: ratingValue
        });

        console.log("Received and saved rating:", ratingValue);
        res.send("Rating submitted successfully!");
    } catch (err) {
        next(err);
    }
});

const albums = {
    "blond": {
        title: "Blond",
        artist: "Frank Ocean",
        price: "41.99",
        coverImage: "/images/blond.png",
        description: "Blond is American singer Frank Ocean's second studio album. It features guest vocal appearances from Andre 3000, Kanye West, Beyonce, and many others.",
        tracks: [
            "Nikes",
            "Ivy",
            "Pink + White",
            "Be Yourself",
            "Solo",
            "Skyline To",
            "Self Control",
            "Good Guy",
            "Nights",
            "Solo (Reprise)",
            "Pretty Sweet",
            "Facebook Story",
            "Close to You",
            "White Ferrari",
            "Seigfried",
            "Godspeed",
            "Futura Free"
        ]
    },
    "changes": {
        title: "Changes",
        artist: "Vacations",
        price: "27.99",
        coverImage: "/images/changes.png",
        description: "Changes is indie-rock band Vacations debut album. This album contains their most popular song to date, \"Telephones\".",
        tracks: [
            "Anything Could Happen",
            "On Hold",
            "Moving Out",
            "Telephones",
            "Club Social",
            "Steady",
            "Honey",
            "Soft",
            "Be There",
            "In Retrospect"
        ]
    },
    "demon-days": {
        title: "Demon Days",
        artist: "Gorillaz",
        price: "39.99",
        coverImage: "/images/demon.jpg",
        description: "Demon Days is british virtual band \"Gorillaz\" second studio album. It is certified six times platnium in the UK and double platnium in the USA.",
        tracks: [
            "Intro",
            "Last Living Souls",
            "Kids With Guns",
            "O Green World",
            "Dirty Harry",
            "Feel Good Inc.",
            "El Manana",
            "Every Planet We Reach Is Dead",
            "November Has Come",
            "All Alone",
            "White Light",
            "DARE",
            "Fire Coming Out of the Monkey's Head",
            "Don't Get Lost in Heaven",
            "Demon Days"
        ]
    },
    "flower-boy": {
        title: "Flower Boy",
        artist: "Tyler, The Creator",
        price: "27.99",
        coverImage: "/images/flower.png",
        description: "Flower Boy is the fourth studio album by rapper Tyler, The Creator. The album was released July 21st 2017. It was nominated for a grammy award for \"Best Rap Album\".",
        tracks: [
            "Foreword",
            "Where this Flower Blooms",
            "Sometimes...",
            "See You Again",
            "Who Dat Boy",
            "Pothole",
            "Garden Shed",
            "Boredom",
            "I Ain't Got Time!",
            "911/Mr.Lonely",
            "Droppin' Seeds",
            "November",
            "Glitter",
            "Enjoy Right Now, Today"
        ]
    },
    "because-the-internet": {
        title: "Because The Internet",
        artist: "Childish Gambino",
        price: "41.99",
        coverImage: "/images/internet.gif",
        description: "Because The Internet is American Rapper Childish Gambino's (also known as Donald Glover) second studio album. It contains such hits as \"3005\", \"Sweatpants\", and \"Worldstar\".",
        tracks: [
            "The Library - Intro",
            "Crawl",
            "Worldstar",
            "Dial Up",
            "The Worst Guys",
            "Shadows",
            "Telegraph Ave (\"Oakland\" by Lloyd)",
            "Sweatpants",
            "3005",
            "Playing Around Before the Party Starts",
            "The Party",
            "No Exit",
            "Death By Numbers",
            "Flight of the Navigator",
            "Zealots of Stockholm [Free Information]",
            "Urn",
            "Pink Toes",
            "Earth: The Oldest Computer (The Last Night)",
            "Life: The Biggest Troll (Andrew Aurenheimer)"
        ]
    },
    "late-registration": {
        title: "Late Registration",
        artist: "Kanye West",
        price: "39.99",
        coverImage: "/images/late.jpg",
        description: "Late Registration is the second studio album by American rapper and producer Kanye West. It is a follow up to his smash debut album \"The College Dropout\".",
        tracks: [
            "Wake Up Mr. West",
            "Heard 'Em Say",
            "Touch the Sky",
            "Gold Digger",
            "Skit No.1",
            "Drive Slow",
            "My Way Home",
            "Crack Music",
            "Roses",
            "Bring Me Down",
            "Addiction",
            "Skit No.2",
            "Diamonds From Sierra Leone (Remix)",
            "We Major",
            "Skit No.3",
            "Hey Mama",
            "Celebration",
            "Skit No.4",
            "Gone"
        ]
    },
    "the-new-abnormal": {
        title: "The New Abnormal",
        artist: "The Strokes",
        price: "39.99",
        coverImage: "/images/strokes.png",
        description: "The New Abnormal is the sixth studio album from american indie rock band The Strokes. It is their first studio album in seven years.",
        tracks: [
            "The Adults Are Talking",
            "Selfless",
            "Brooklyn Bridge to Chorus",
            "Bad Decisions",
            "Eternal Sunshine",
            "At the Door",
            "Why are Sundays So Depressing",
            "Not the Same Anymore",
            "Ode to the Mets"
        ]
    },
    "live-at-sofi-stadium": {
        title: "Live At SoFi Stadium",
        artist: "The Weeknd",
        price: "33.99",
        coverImage: "/images/Weeknd.jpg",
        description: "Live at SoFi Stadium is Canadian singer the Weeknd's first live album. This vinyl printing is a special edition releasing for Record Store Day.",
        tracks: [
            "Intro (Live)",
            "Alone Again (Live)",
            "Gasoline (Live)",
            "Sacrifice (Live)",
            "How Do I Make You Love Me?",
            "Can't Feel My Face (Live)",
            "Take My Breath (Live)",
            "Hurricane (Live)",
            "The Hills (Live)",
            "Often (Live)",
            "Crew Love (Live)",
            "Starboy (Live)",
            "Heartless (Live)",
            "Low Life (Live)",
            "Or Nah(Live)",
            "Kiss Land (Live)",
            "Party Monster (Live)",
            "Faith (Live)",
            "After Hours (Live)",
            "Out of Time (Live)",
            "I Feel It Coming (Live)",
            "Die For You(Live)",
            "Is There Someone Else?",
            "I Was Never There (Live)",
            "Wicked Games (Live)",
            "Call Out My Name (Live)",
            "The Morning (Live)",
            "Save Your Tears (Live)",
            "Less Than Zero (Live)",
            "Blinding Lights (Live)",
            "Outro (Live)"
        ]
    },
    "funk-odyssey": {
        title: "A Funk Odyssey",
        artist: "Jamiroquai",
        price: "31.99",
        coverImage: "/images/jam.png",
        description: "A Funk Odyssey is the fifth studio album by English funk band Jamiroquai. It contains such hits as \"Little L\" and \"You Give Me Something\".",
        tracks: [
            "Feel So Good",
            "Little L",
            "You Give Me Something",
            "Corner of the Earth",
            "Love Foolosophy",
            "Stop Don't Panic",
            "Black Crow",
            "Main Vein",
            "Twenty Zero One",
            "Picture of My Life"
        ]
    },
    "patience": {
        title: "Patience",
        artist: "George Michael",
        price: "39.99",
        coverImage: "/images/patience.jpg",
        description: "Patience is the fifth and final studio album by English pop star George Michael. It was released in 2004 and contains such hits as Amazing and Flawless (Go to the City).",
        tracks: [
            "Patience",
            "Amazing",
            "John and Elvis Are Dead",
            "Cars and Trains",
            "Round Here",
            "Shoot the Dog",
            "My Mother Had a Brother",
            "Flawless (Go to the City)",
            "American Angel",
            "Precious Box",
            "Please Send Me Someone (Anselmo's Song)",
            "Freeek!",
            "Patience (Reprise)"
        ]
    }, 
    "songs-for-the-deaf": {
        title: "Songs for the Deaf",
        artist: "Queens of the Stone Age",
        price: "39.99",
        coverImage: "/images/deaf.png",
        description: "Songs for the Deaf is the third studio album by American rock band Queens of the Stone Age. It was the last album to feature bass player and vocalist Nick Oliveri, and the first to feature Nirvana and Foo Fighters drummer Dave Grohl.",
        tracks: [
            "The Real Song for the Deaf",
            "You Think I Ain't Worth a Dollar, But I Feel Like a Millionaire",
            "No One Knows",
            "First It Giveth",
            "A Song for the Dead",
            "The Sky Is Fallin'",
            "Six Shooter",
            "Hangin' Tree",
            "Go with the Flow",
            "Gonna Leave You",
            "Do It Again",
            "God Is in the Radio",
            "Another Love Song",
            "Song for the Deaf",
            "Mosquito Song (Hidden Track)"
        ]
    }, 
    "this-old-dog": {
        title: "This Old Dog",
        artist: "Mac Demarco",
        price: "39.99",
        coverImage: "/images/dog.jpg",
        description: "This Old Dog is the Third studio album by Canadian singer-songwriter Mac Demarco. It was a huge departure from his previous albums, and was more mellow and introspective than his previous work.",
        tracks: [
            "My Old Man",
            "This Old Dog",
            "Baby You're Out",
            "For the First Time",
            "One Another",
            "Still Beating",
            "Sister",
            "Dreams from Yesterday",
            "A Wolf Who Wears Sheeps Clothes",
            "One More Love Song",
            "On the Level",
            "Moonlight on the River",
            "Watching Him Fade Away"
        ]
    },
    "invitation-to-hers": {
        title: "Invitation to Her's",
        artist: "Her's",
        price: "39.99",
        coverImage: "/images/invitation.png",
        description: "Invitation to Her's is the second and final studio album from British indie pop band Her's. It was released in 2018, and was the last album to be released before the death of both members in a tragic car accident.",
        tracks: [
            "Harvey",
            "Mannies Smile",
            "If You What's Right",
            "Carry the Doubt",
            "Low Beam",
            "Breathing Easy",
            "Blue Lips",
            "She Needs Him",
            "Love on the Line (Call Now)",
            "Don't Think It Over",
            "Under Wraps"
        ]
    },
    "saturation2": {
        title: "Saturation II",
        artist: "Brockhampton",
        price: "39.99",
        coverImage: "/images/sat2.jpg",
        description: "Saturation II, the second installment in American rap collective/boy band Brockhamptons Saturation trilogy. It was release mere months between the first and third installments",
        tracks: [
            "Gummy",
            "Queer",
            "Jello",
            "Teeth",
            "Swamp",
            "Scene 1",
            "Tokyo",
            "Jesus",
            "Chick",
            "Junky",
            "Scene 2",
            "Fight",
            "Sweet",
            "Gamba",
            "Sunny",
            "Summer"
        ]
    },
    "fancy-that": {
        title: "Fancy That",
        artist: "PinkPantheress",
        price: "39.99",
        coverImage: "/images/fancy.jpg",
        description: "Fancy that is the second studio album by British singer, songwriter, and producer PinkPantheres, Fancy that contains several instant classics such as Illegal, Stateside, and Girl Like Me",
        tracks: [
            "Illegal",
            "Girl Like Me",
            "Tonight",
            "Stars",
            "Intermission",
            "Noises",
            "Nice to Know You",
            "Stateside",
            "Romeo"
        ]
    }
};

// Dynamic album route using Nunjucks template views/album.html
app.get("/album/:slug", async (req, res, next) => {
    try{
    const slug = req.params.slug;
    const album = albums[slug];

    if (!album) {
        return next(); // Triggers your 404 handler if slug isn't found
    }

     const reviews = await Rating.find({ albumName: album.title });
     const reviewCount = reviews.length;
     const sum = reviews.reduce((total, item) => total + Number(item.rating || 0), 0);
     const averageRating = reviewCount > 0 ? (sum / reviewCount).toFixed(1) : null;

    res.render("album.html", { album, slug, reviewCount, averageRating });
    } catch (err) {
    next(err);
    }
});

app.post("/album/:slug/review", async (req, res, next) => {
    try{
        const album = albums[req.params.slug];
        if (!album) {
            return next();
        }
        const ratingValue = Number(req.body.rating);
        const commentText = req.body.comment || ""; // Default comment if none is provided

        if(isNaN(ratingValue) || ratingValue < 1 || ratingValue > 5) {
            return res.status(400).sendFile(path.join(__dirname, "noNumber.html"));
        }

        await Rating.create({
            albumName: album.title,
            rating: ratingValue,
            comment: commentText
        });

         const params = new URLSearchParams({
            reviewed: "1",
            album: album.title,
            rating: String(ratingValue),
            comment: commentText
        });

        console.log(`Received and saved rating for ${album.title}: ${ratingValue}, comment: ${commentText}`);
       // res.send("Rating and comment submitted successfully!");
        res.redirect(`/music?${params.toString()}`); // Redirect back to the music page after submission
    } catch (err) {
        next(err);
    }
});

app.get("/about", (req, res) => res.render("about.HTML"));
app.get("/music", (req, res) => {
    const submittedReview = req.query.reviewed === "1"
        ? {
            album: req.query.album,
            rating: req.query.rating,
            comment: req.query.comment || ""
        }
        : null;

    res.render("music.HTML", { albums, submittedReview });
});
app.get("/news", (req, res) => res.render("news.HTML"));

//Custom error handlers 
app.use((err, req, res, next) => {
    res.status(500).sendFile(path.join(__dirname, '500.html'));
});

app.use((req, res, next) => {
    res.status(404).sendFile(path.join(__dirname, '404.html'));
});

app.use((err, req, res, next) => {
    res.status(400).sendFile(path.join(__dirname, 'noNumber.html'));
});

mongoose
    .connect(uri)
    .then(() => {
        console.log("Connected to MongoDB Atlas via Mongoose");
        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server listening on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error("MongoDB connection error:", err);
    });

//MongoDB connection string
//mongodb+srv://cartergiesb_db_user:<db_password>@cluster0.gouckur.mongodb.net/
//cartergiesb_db_user
//KLTpz2kTfw9ABsGt

