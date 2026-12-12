import{useState} from "react";
import{useNavigate} from "react-router";


export default function LoginPage({onLogin}) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setErrors] = useState({});
    const navigate = useNavigate();

    const handleSubmit = (e)=>{
        e.preventDefault();
        const newErrors = {};
        if(!username.trim()) newErrors.username = "Username is required";
        if(!password.trim()) newErrors.password ="Password is required";

        if(Object.keys(newErrors).length>0){
            setErrors(newErrors);
            return;
        }

        const cleanUser = username.trim().toLocaleLowerCase();
        if(cleanUser === "admin" || cleanUser==="cashier"){
            const role = cleanUser === "admin" ? "admin" : "cashier";
            const displayName = cleanUser === "admin" ? "Sam" : "Cashier 1";
            onLogin({name: displayName, role});
            navigate(role==="admin" ? "/products" : "/pos");

        }else{
            setErrors({username: "Use demo account: admin or cashier"});

        }


    };

    return (
        <div className="login-wrapper">
            <form action="" className="login-card" onSubmit={handleSubmit}>
                <h1>Clothes Shop POS</h1>
                <p className="subtitle">Sign in to continue</p>

                <div className="form-group">
                    <label>username</label>
                    <input 
                        type="text" 
                        placeholder="Enter username" 
                        className={error.username ? "input-error" : ""} 
                        value={username}
                        onChange={(e)=>{
                            setUsername(e.target.value);
                            setErrors({...error, username: ""});
                        }}
                    />

                    {error.username && <span className="error-text">{error.username}</span>}
                </div>

                <div>
                    <div className="form-group">
                        <label htmlFor="">password</label>
                        <input 
                        type="password" 
                        placeholder="*******"
                        className={error.password ? "input-error" : ""}
                        value={password}
                        onChange={(e)=>{
                            setPassword(e.target.value);
                            setErrors({...error, password: ""});
                        }}
                        />

                        {error.password && <span className="error-text">{error.password}</span>}
                    </div>

                    <button type="submit" className="btn-dark full-width" >Log in</button>
                </div>
            </form>
        </div>
    );

}