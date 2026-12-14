var express = require("express");
var app = express();
var cors = require("cors");
var path = require("path");

// Loads environment variables from the config file
require("dotenv").config({ path: "./config.env" });

const { MongoClient, ObjectId } = require("mongodb");

// Builds the MongoDB connection URL using environment variables
const uri = process.env.MONGODB_PREFIX +
    process.env.MONGODB_USERNAME + ":" +
    process.env.MONGODB_PASSWORD +
    process.env.MONGODB_URL;

// Connects to the MongoDB database
const client = new MongoClient(uri);
const db = client.db("Coursework");

// Allow frontend requests and read JSON data
app.use(cors());
app.use(express.json());

var publicPath = path.resolve(__dirname, "staticFiles", "images");
app.use("/images", express.static(publicPath));

app.use(function(request, response, next) {
    console.log("Incoming " + request.method + " request to " + request.url);
    next();
});

// GET route: Retrieves all lessons from the database
app.get("/lessons", async function(request, response) {
    let collection = await db.collection("Lessons");
    let results = await collection.find({}).toArray();
    response.send(results);
});

app.get("/altlessons", async function(request, response) {
    let collection = await db.collection("Lessons");
    let results = await collection.find({ space: { $gte: 1 } }).toArray();
    response.send(results);
});

// GET route: Searches lessons by subject, location, price or available spaces
app.get("/search", async function(request, response) {
    let keyword = request.query.keyword;

    let collection = db.collection("Lessons");

    let results = await collection.find({
        $or: [
            { subject: { $regex: keyword, $options: "i" } },
            { location: { $regex: keyword, $options: "i" } },
            {
                $expr: {
                    $regexMatch: {
                        input: { $toString: "$price" },
                        regex: keyword,
                        options: "i"
                    }
                }
            },
            {
                // Converts the price into text
                $expr: {
                    $regexMatch: {
                        input: { $toString: "$space" },
                        regex: keyword,
                        options: "i"
                    }
                }
            }
        ]
    }).toArray();

    response.send(results);
});

// GET route: Retrieves all teachers or searches by first or last name
app.get("/teachers", async function(request, response) {
    let keyword = String(request.query.keyword || "");
    let collection = db.collection("Teachers");
    let results;

    if (keyword.trim() === "") {
        results = await collection.find({}).toArray();
    } else {
        results = await collection.find({
            $or: [
                { firstName: { $regex: keyword, $options: "i" } },
                { lastName: { $regex: keyword, $options: "i" } }
            ]
        }).toArray();
    }
    response.send(results);
});

// GET route: Finds a teacher and retrieves the lessons assigned to them
app.get("/teachers/:id/lessons", async function(request, response) {
    let teacherCollection = db.collection("Teachers");
    let lessonCollection = db.collection("Lessons");
    let teacher = await teacherCollection.findOne({
        _id: new ObjectId(request.params.id)
    });
    // Returns an error if the requested teacher does not exist
    if (teacher == null) {
        return response.status(404).send("Teacher not found!");
    }
    let results = await lessonCollection.find({
        id: { $in: teacher.lessonIds }
    }).toArray();

    response.send(results);
});

// PUT route: Updates lesson information, including available spaces
app.put("/lessons/:_id", async function(request, response) {
    let body = request.body;
    let collection = db.collection("Lessons");
    let tempid = request.params._id;

    // Finds the lesson using its MongoDB ObjectId
    const query = { _id: new ObjectId(tempid) };
    const updates = {
        $set: body
    };

    let result = await collection.updateOne(query, updates);

    response.send(result);
    console.log(result);
});

// POST route: Saves a customer's order in the Orders collection
app.post("/orders", async function(request, response) {
    let order = request.body;
    let collection = db.collection("Orders");
    let result = await collection.insertOne(order);
    response.json({
        acknowledged: result.acknowledged,
        message: "Order saved successfully!",
        orderID: result.insertedId
    });
});

// GET route: Counts how many times a lesson has been ordered
app.get("/enrolment/:lessonid", async function(request, response) {
    let lessonId = parseInt(request.params.lessonid);
    let collection = db.collection("Orders");
    let results = await collection.aggregate([
        { $unwind: "$lessons" },
        { $match: { lessons: lessonId } },
        { $count: "enrolment" }
    ]).toArray();

    // Returns zero if the lesson has not been ordered
    let enrolment = results.length > 0 ? results[0].enrolment : 0;
    response.json({ enrolment: enrolment });
});

// Alternative POST route: Prevents orders using an existing phone number
app.post("/altorders", async function(request, response) {
    let order = request.body;
    let collection = db.collection("Orders");

    let existingOrder = await collection.findOne({ phone: order.phone });

    if (existingOrder == null) {
        let result = await collection.insertOne(order);

        response.json({
            message: "Order saved successfully!",
            orderID: result.insertedId
        });
    } else {
        response.status(409).json({
            message: "An order with this telephone number already exists."
        });
    }
});

// DELETE route: Deletes an order using its MongoDB ObjectId
app.delete("/orders/:id", async function (req, res) {
    const query = { _id: new ObjectId(req.params.id) };
    const collection = db.collection("Orders");

    let result = await collection.deleteOne(query);

    console.log(result);
    res.status(200).send(result);
});

// Handles requests to routes that do not exist
app.use(function(request, response) {
    response.status(404).send("Page not found!");
});

// Starts the server using the available port
const port = process.env.PORT || 3000;

app.listen(port, function() {
    console.log("App started on port " + port);
});
