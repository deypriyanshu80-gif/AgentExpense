//JWT
const jwt=require('jsonwebtoken');
function authenticate(req,res,next)
{
    const authHeader=req.headers.authorization;
    if(!authHeader?.startsWith('Bearer '))
    {
        return res.status(401).json({error:'no tokens provided'});
    }
    const token=authHeader.slice(7);
    try{
        const  decoded=jwt.verify(token,process.env.JWT_ACCESS_SECRET,{
            algorithms:['HS256']
        })
        req.userid=decoded.userid;
        next();
    }
    catch(err)
    {
        if(err.name=='TokenExpiredError')
            return res.status(401).json({Message:'token expired'});
    else
        return res.status(401).json({Message:'Invalid token'});
    }

    }
    module.exports=authenticate;