
function login() {
    const login_discord = () => {
        window.location.href = "http://localhost:3100/auth/discord/login";
    };

    return (
        <button onClick={login_discord}>login with discord</button>
    );
}

export default login;