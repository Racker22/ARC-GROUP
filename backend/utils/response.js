const serialize = require("./bigIntSerializer");

exports.send = (res, data, status = 200) => {
  return res.status(status).json(serialize(data));
};

exports.error = (res, message, status = 500) => {
  return res.status(status).json({
    success: false,
    message,
  });
};