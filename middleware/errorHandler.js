const errorHandler = (err,req,res,next)=>{
    let error = {...err};
    error.message = err.message;
    console.log('Error:',err);
    if(err.name === 'CastError'){
        const message = 'Resource not found';
        error.message = message;
        error.statusCode = 404;
    }
    if(err.code === 11000){
        const field = Object.keys(err.keyValue)[0];
        const message = `Duplicate field name for ${field}. Please use another value`;
        error.message = message;
        error.statusCode = 400;
    }
    if(err.name === 'ValidationError'){
        const message = Object.values(err.errors)
        .map((val) => val.message)
        .join(', ');
        error.message = message;
        error.statusCode = 400;
    }
      if(err.name === 'JsonWebTokenError'){
        error.message = 'Invalid token';
        error.statusCode = 401;
      }
      if(err.name === 'TokenExpiredError'){
        error.message = 'Token expired';
        error.statusCode = 401;
      }
      res.status(error.statusCode || 500).json({
        success:false,
        message: error.message || 'Server Error',
      });
};
module.exports = errorHandler;