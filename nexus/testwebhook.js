const express = require("express");
const bodyParser = require("body-parser");

const app = express();
const port = process.env.PORT || 3000;

app.use(bodyParser.json());

app.post("/api/github/webhook", (req, res) => {
  console.log("Received a POST request");
  console.log("Headers:", req.headers);
  console.log("Body:", req.body);

  // Respond to GitHub to acknowledge receipt of the webhook
  res.status(200).send("Webhook received");
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
