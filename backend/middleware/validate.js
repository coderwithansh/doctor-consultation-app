const {validationResult} = require('express-validator');

module.exports = (req,res,next) =>{
    const error = validationResult(req);
    if(!error.isEmpty()){
        return res.badRequest("Validation Error", error.array())
    }
    next();
} 