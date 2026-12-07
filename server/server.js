import express from "express";
import cors from "cors";
import 'dotenv/config';
import cookieParser from "cookie-parser";
import connectdb from "./config/mongodb.js";
import authRouter from "./routes/authRoutes.js";
import helmet from "helmet";
import userRouter from "./routes/userRoutes.js";

const app = express();
const port = process.env.PORT || 4000; //if port is not given then it will run on 4000
connectdb();

app.use(
  helmet.contentSecurityPolicy({
    useDefaults: true,
    directives: {
      defaultSrc: ["'self'"],
      fontSrc: ["'self'", "http://localhost:4000", "data:"], // allow your local font
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'","http://localhost:5173"], // WebSocket/AJAX allowed if needed
    },
  })
);

const allowedOrigins = ['http://localhost:5173'];

app.use(express.json());
app.use(cookieParser());
app.use(cors({origin:allowedOrigins ,credentials:true}));


//API endpoints
app.get('/',(req,res) => {
    res.send("MSN");
})

app.use('/api/auth',authRouter);
app.use('/api/user',userRouter);

app.listen(port,()=>{
    console.log("listning");
})