var express = require("express");
var app = express();
var cors = require("cors");
var path = require("path");

app.use(cors());
app.use(express.json());

var publicPath = path.resolve(__dirname, "staticFiles", "images");
app.use("/images", express.static(publicPath));

app.use(function(request, response, next) {
    console.log("Incoming " + request.method + " request to " + request.url);
    next();
});

var lessons = [
    {
        id: 1001,
        subject: 'Computer Science',
        location: 'Hendon',
        price: 25,
        space: 5,
        image: 'images/computing.jpg',
        imageAlt: 'A computer used for learning'
    },
    {
        id: 1002,
        subject: 'Maths',
        location: 'Hendon',
        price: 30,
        space: 5,
        image: 'images/maths.png',
        imageAlt: 'Math lesson'
    },
    {
        id: 1003,
        subject: 'English',
        location: 'Hendon',
        price: 30,
        space: 5,
        image: 'images/english.jpg',
        imageAlt: 'English lesson'
    },
    {
        id: 1004,
        subject: 'Biology',
        location: 'Hendon',
        price: 25,
        space: 5,
        image: 'images/biology.jpg',
        imageAlt: 'Biology lesson'
    },
    {
        id: 1005,
        subject: 'Chemistry',
        location: 'Hendon',
        price: 25,
        space: 5,
        image: 'images/chemistry.jpg',
        imageAlt: 'Chemistry lesson'
    },
    {
        id: 1006,
        subject: 'Physics',
        location: 'Hendon',
        price: 25,
        space: 5,
        image: 'images/physics.webp',
        imageAlt: 'Physics lesson'
    },
    {
        id: 1007,
        subject: 'Geography',
        location: 'Hendon',
        price: 15,
        space: 5,
        image: 'images/geography.jpg',
        imageAlt: 'Geography lesson'
    },
    {
        id: 1008,
        subject: 'History',
        location: 'Hendon',
        price: 15,
        space: 5,
        image: 'images/history.jpg',
        imageAlt: 'History lesson'
    },
    {
        id: 1009,
        subject: 'Religious Education',
        location: 'Hendon',
        price: 15,
        space: 5,
        image: 'images/religious.jpg',
        imageAlt: 'Religious studies lesson'
    },
    {
        id: 1010,
        subject: 'Business',
        location: 'Hendon',
        price: 15,
        space: 5,
        image: 'images/business.webp',
        imageAlt: 'Business lesson'
    }
];

app.get("/lessons", function(request, response) {
    response.json(lessons);
});

app.post("/orders", function(request, response) {
    var order = request.body;

    console.log("New order received:");
    console.log("Name: " + order.name);
    console.log("Phone: " + order.phone);
    console.log("Lessons: " + order.lessons);

    response.json({ message: "Order received!" });
});

app.use(function(request, response) {
    response.status(404).send("Page not found!");
});

app.listen(3000, function() {
    console.log("App started on port 3000");
});
