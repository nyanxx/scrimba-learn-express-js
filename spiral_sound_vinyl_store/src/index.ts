import app from "./app";
import config from "./config";

app.listen(config.PORT, () => {
  console.log(`❤️‍🔥 Server is listed on http://localhost:${config.PORT}`);
});
