const express=require("express");
const cors =require("cors");
require("dotenv").config();
const app = express();
app.use(cors());
app.use(express.json());
app.get("/",(req,res)=> {
    res.send("Course Platform Backend ishlayapti!");

});
app.get("/api/health",(req,res) => {
    res.json({
        success:true,
        message:"Server ishlayapti"
    });
});
const PORT = process.env.PORT ||5000;
app.listen(PORT,() => {
    console.log(`Server ${PORT}-portda ishlayapti`);
});