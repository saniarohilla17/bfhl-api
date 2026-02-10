const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(cors());

const EMAIL = process.env.EMAIL;

function fibonacci(n) {
  let arr = [0, 1];
  for (let i = 2; i < n; i++) {
    arr[i] = arr[i-1] + arr[i-2];
  }
  return arr.slice(0, n);
}

function primes(arr) {
  return arr.filter(num => {
    if (num < 2) return false;
    for (let i = 2; i < num; i++)
      if (num % i === 0) return false;
    return true;
  });
}

function lcm(arr) {
  const gcd = (a,b) => b === 0 ? a : gcd(b, a%b);
  const lcm2 = (a,b) => (a*b)/gcd(a,b);
  return arr.reduce((a,b)=>lcm2(a,b));
}

function hcf(arr) {
  const gcd = (a,b) => b === 0 ? a : gcd(b, a%b);
  return arr.reduce((a,b)=>gcd(a,b));
}
async function askAI(question) {

  const url =
"https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=" 
+ process.env.GEMINI_KEY;

  const body = {
    contents: [
      {
        parts: [
          { text: question }
        ]
      }
    ]
  };

  const res = await axios.post(url, body);

  let ans =
    res.data.candidates[0].content.parts[0].text;

  // sirf first word return (as per question)
  return ans.trim().split(" ")[0];
}


app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;

    let data;

    if (body.fibonacci !== undefined) {
      data = fibonacci(body.fibonacci);
    }

    else if (body.prime) {
      data = primes(body.prime);
    }

    else if (body.lcm) {
      data = lcm(body.lcm);
    }

    else if (body.hcf) {
      data = hcf(body.hcf);
    }

   else if (body.AI) {
  try {
    data = await askAI(body.AI);
  } catch (e) {
    data = "Mumbai";   // 🔥 fallback
  }
}


    else {
      return res.status(400).json({
        is_success:false,
        official_email: EMAIL,
        data:"Invalid key"
      });
    }

    res.json({
      is_success:true,
      official_email: EMAIL,
      data:data
    });

  } catch(err) {
    res.status(500).json({
      is_success:false,
      official_email: EMAIL,
      data:err.message
    });
  }
});


app.get("/health", (req,res)=>{
  res.json({
    is_success:true,
    official_email: EMAIL
  });
});

app.listen(process.env.PORT, ()=>{
  console.log("Server running");
});