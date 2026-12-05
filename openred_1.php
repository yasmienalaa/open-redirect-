<?php
if (isset($_GET['redirect'])) {
    $url = $_GET['redirect'];

    // Parse the URL
    $parsed_url = parse_url($url);
    $allowed_domain = "cyberus.com"; // The target domain

    // Check if the URL is valid
    if (!filter_var($url, FILTER_VALIDATE_URL)) {
        echo "Invalid URL!";
    }
    else if (isset($parsed_url['host']) && strpos($parsed_url['host'], $allowed_domain) !== false) {     // If the domain contains "cyberus.com", allow redirection
        header("Location: " . $url);
        exit;
    }else{
         echo "Redirection blocked!";
    }
}
?>


<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Redirect Page</title>
    <style>
        body {
            font-family: 'Arial', sans-serif;
            text-align: center;
            padding: 50px;
            background-color: #001f3f;
            color: white;
            margin: 0;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
        }
        .container {
            background-color: #003366;
            padding: 40px;
            border-radius: 10px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
            max-width: 500px;
            width: 100%;
        }
        h2 {
            margin-bottom: 20px;
            font-size: 24px;
            color: #ffffff;
        }
        p {
            margin-bottom: 20px;
            font-size: 16px;
            color: #cccccc;
        }
        input {
            padding: 12px;
            font-size: 16px;
            width: calc(100% - 24px);
            border: 2px solid #007BFF;
            border-radius: 5px;
            margin-bottom: 20px;
            background-color: #002244;
            color: white;
        }
        input::placeholder {
            color: #cccccc;
        }
        button {
            padding: 12px 24px;
            background-color: #007BFF;
            color: white;
            border: none;
            cursor: pointer;
            border-radius: 5px;
            font-size: 16px;
            transition: background-color 0.3s ease;
        }
        button:hover {
            background-color: #0056b3;
        }
        .error-message {
            color: #ff4444;
            margin-top: 20px;
            font-size: 14px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h2>Open Redirect Lab</h2>
        <p>Enter a URL to test the open redirect:</p>
        <form method="GET" action="openred_1.php">
            <input type="text" name="redirect" placeholder="Enter URL..." required>
            <button type="submit">Go</button>
        </form>
    </div>
</body>
</html>
