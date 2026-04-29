const JWT = require('jsonwebtoken');
const Doctor = require('../model/doctor');
const Patient = require('../model/patient');

module.exports = {
  authenticate: async (req, res, next) => {
    try {
      const header = req.headers.authorization;
      const token =header.startsWith('Bearer ') ? header.slice(7) : null;
      if (!token) return res.unauthorized("Missing token");

      const decode = JWT.verify(token, process.env.JWT_SECRET);
      req.auth = decode;

      if (decode.type === 'doctor') {
        req.user = await Doctor.findById(decode.id);
      } else if (decode.type === 'patient') {
        req.user = await Patient.findById(decode.id);
      }

      if (!req.user) return res.unauthorized('Invalid user');
      next();
    } catch (error) {
      return res.unauthorized('Invalid or expired token');
    }
  },

  requireRole: role => (req, res, next) => {
    if (!req.auth || req.auth.type !== role) {
      return res.forbidden('Insufficient role permission'); // typo fixed
    }
    next();
  }
};

// const JWT = require('jsonwebtoken');
// const Doctor = require('../model/doctor');
// const Patient = require('../model/patient');



// module.exports = {
//     authenticate: async (req,res,next) => {
//         try {
//             const header = req.headers.authorization;
//             const token = header.startsWith('Bearer') ? header.slice(7) :null;

//             if(!token) return res.unauthorized("missing token");

//             const decode = JWT.verify(token, process.env.JWT_SECRET);
//             req.auth = decode;

//             if(decode.type === 'doctor'){
//                 res.user = await Doctor.findById(decode.id);
//             }else if(decode.type === 'patient'){
//                 res.user = await Patient.findById(decode.id);
//             }

//             if(!req.user){ return res.unauthorized('Invaild user');}
//             next();
//         } catch (error) {
//             return res.unauthorized('Invalid or expired token');
//         }
//     },
//     requireRole : role => (req,res,next) =>{
//         if(!req.auth || req.auth.type !== role){
//             return res.fotbidden('Insufficient role permission');
//         }
//         next();
//     }
// }
