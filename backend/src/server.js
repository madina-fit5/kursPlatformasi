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
app.get("/api/courses", (req,res) => {
    res.json({
        success:true,
        courses:[
            {
                id: 1,
                name: "Frontend dasturlash",
                description: "HTML,CSS va JavaScript",
                duration: "3 oy"
            },
            {
                id: 2,
                name: "Backend dasturlash",
                description: "Node.js va Express",
                duration: "4 oy"
            },
            {
                id: 3,
                name: "Python dasturlash",
                description: "Python asoslari",
                duration: "3 oy"
            }

        ]
    });
});
app.post("/api/enroll",(req,res) => {
    const { studentNme,courseId } = req.body;

    res.json ({
        success: true,
        message: `${studentName} kursga muvaffaqiyatli yozildi`,
        courseId: courseId
    });
});


const PORT = process.env.PORT ||5000;
app.listen(PORT,() => {
    console.log(`Server ${PORT}-portda ishlayapti`);
});