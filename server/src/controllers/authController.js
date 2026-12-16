

//register USER
app.post('/api/register',async(req,res)=>{
    const {name,email,password,monthlyBudget}=req.body;
    if(!name||!email||!password)
        return res.status(404).json({message:'bad request'});
    const NormalisedEmail=email.trim().lowercase();
    const ExistingUser=await User.findOne({email:NormalisedEmail});
    if(ExistingUser)
        return res.status(409).json({message:'already registerd'});
    const hashed=await bcrypt.hash(password,12);
    const user=await User.create({name:name.trim(),email:NormalisedEmail,password:hashed});
     const accessToken=JsonWebTokenError.sign(
        {
            userId:user._id,    //creation of req.user.id,,it is tamper proof and hence is used in personal tasks of an user
        },
        process.env.JWT_ACCESS_SECRET,
        {
            algorithm:'HS256',expiresIn:'15m'
        }
    );
    res.status(201).json({message:'User created',
                        token:accessToken,
                        user:{
                            id:user._id,
                            email:user.email,
                            name:user.name,
                            monthlyBudget:user.monthlyBudget,
                        }}
    );

})
//login User
app.post('/api/login',async(req,res)=>{
    const {name,email,password,monthlyBudget}=req.body;
    if(!email||!password)
    {
        return res.status(404).json({message:'bad request'});
    }
    const userEmail=await User.findOne({email:email.toLowercase()}).select('+password');
    if(!userEmail)
    {
        return res.status(401).json({error:'Invalid credentials'});
    }
    const isMatch=await bcrypt.compare(password,user.password);
    if(!isMatch)
        return res.status(401).jason({error:'Invalid credentials'});
    const accessToken=JsonWebTokenError.sign(
        {
            userId:user._id,
        },
        process.env.JWT_ACCESS_SECRET,
        {
            algorithm:'HS256',expiresIn:'15m'
        }
    );
    res.json({token:accessToken,
        user:{
            id:user._id,
            email:user.email,
            name:user.name,
            monthlyBudget:user.monthlyBudget,
        }
    });//sent from server to the user like wristband
})
// since the auth was not made in react , we will have to build a mechanism so upon refresh stuff like name , email, password
//,monthly Budget dont vanish .
app.get('/api/auth/me',async(req,res)=>{
    const user=await User.findById(req.user.id);
    if(!user)
       return res.status(404).json({message:'user not found'});
    res.status(200).json({message:'ok',
        user:{
            id:user._id,
            email:user.email,
            name:user.name,
            monthlyBudget:user.monthlyBudget
        },
})
})
//lets the user change their monthly budget -->>
app.put('/api/auth/updateBudget',async(req,res)=>{
    const {monthlyBudget}=req.body || {};
    const user=await User.findById(req.user.id);
    if(!user)
        return res.status(404).json({message:'user not found'});
    //validate the budget and update
    if(!(typeof monthlyBudget=='number')||!(Number.isFinite(monthlyBudget))||monthlyBudget<0)
        return res.status(400).json({message:'bad request'});
    const updatedBudget=await User.findByIdAndUpdate({monthlyBudget:
        {
            new:true,
            runValidators:true,
        }
    })
    if(updatedBudget==null)
         return res.status(404).json({error:'user not found'});
    res.status(200).json({message:'budget has been updated',
        user:{
            name:user.name,
            monthlyBudget:user.monthlyBudget,
            email:user.email,
            id:user._id,
        }
    })
})