const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@programmingproject.e8odsjn.mongodb.net/?retryWrites=true&w=majority&appName=ProgrammingProject`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    
    
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();

    const groupCollection = client.db("groupDB").collection("groups");

    // group update
    app.put("/groups/:id", async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) };
      const options = { upsert: true };
      const updatedGroup = req.body;
      const updatedDoc = {
        $set: updatedGroup,
      };
      const result = await groupCollection.updateOne(
        filter,
        updatedDoc,
        options
      );
      res.send(result);
    });

    // delete
    app.delete("/groups/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await groupCollection.deleteOne(query);
      res.send(result);
    });

    // myGroups
    app.get("/mygroups/:email", async (req, res) => {
      const email = req.params.email;
      const query = { email: email };

      if (!email) {
        return res.status(400).send({ message: "email is required" });
      }
      const result = await groupCollection.find(query).toArray();
      res.send(result);
    });

    // details button
    app.get("/groups/:id", async (req, res) => {
      const id = req.params.id;
      const product = await groupCollection.findOne({ _id: new ObjectId(id) });
      res.json(product);
    });

    // all-groups data get

    app.get("/groups", async (req, res) => {
      const result = await groupCollection.find().toArray();
      res.send(result);
    });

    // feature-group data get
    app.get("/featuregroups", async (req, res) => {
      const today = new Date().toISOString().split("T")[0];

      const ongoinGroups = await groupCollection
        .find({
          startDate: { $gte: today },
        })
        .sort({ startDate: 1 })
        .limit(6)
        .toArray();

      let result = ongoinGroups;

      if (ongoinGroups.length < 6) {
        const remainingGroups = 6 - ongoinGroups.length;
        const past = await groupCollection
          .find({
            startDate: { $lt: today },
          })
          .sort({ startDate: -1 })
          .limit(remainingGroups)
          .toArray();

        result = ongoinGroups.concat(past);
      }

      res.json(result);
    });

    // add db from server creategroups
    app.post("/groups", async (req, res) => {
      const newGroup = req.body;
      console.log(newGroup);
      const result = await groupCollection.insertOne(newGroup);
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    // console.log(
    //   "Pinged your deployment. You successfully connected to MongoDB!"
    // );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("hobbyhall server is getting");
});

app.listen(port, () => {
  console.log(`hobbyhall server is running on port ${port}`);
});
