const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv")
const apiRoutes = require("./routes/api");
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
    .then(()=> console.log("Connected to MongoDB successfully"))
    .catch((error) => console.error("failed to connect to MongoDB ",error));
app.use("/api",apiRoutes);
app.get("/",(req,res)=>{
    res.send("Welcome to SQL Assignment API");
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});