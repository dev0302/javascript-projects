document.addEventListener('DOMContentLoaded', function(){

    const searchButton = document.getElementById('search-btn');
    const userNameInput = document.getElementById('user-input');
    const statsContainer = document.querySelector('.stats-container');
    const easyProgressCircle = document.querySelector('.easy-progress');
    const mediumProgressCircle = document.querySelector('.medium-progress');
    const hardProgressCircle = document.querySelector('.hard-progress');
    const easyLabel = document.getElementById('easy-label');
    const mediumLabel = document.getElementById('medium-label');
    const hardLabel = document.getElementById('hard-label');
    const cardStatsContainer = document.querySelector('.stats-card');

    //to check validation of username
    function validateUsername(username){

        //The trim() function in JavaScript removes whitespace from both ends of a string.

        if (username.trim() === "") {
            alert("Username cannot be empty! ");
            return false;
        }

        const regex = /^[a-zA-Z0-9_]{1,20}$/;
        const isMatching = regex.test(username);
        if (!isMatching) {
            alert("Enter valid Username");
        }
        return isMatching;
    }

    //to get userdata from username

    async function fetchUserDetails(username){
        const url = 'xyz';
        try{
            searchButton.disabled = true;
            searchButton.textContent = "Searching....";
            searchButton.style.color = "black";

            // const response = await fetch(url);
            const proxyUrl = 'https://cors-anywhere.herokuapp.com/' 
            const targetUrl = 'https://leetcode.com/graphql/';
            
            const myHeaders = new Headers();
            myHeaders.append("content-type", "application/json");

            const graphql = JSON.stringify({
                query: "\n    query userSessionProgress($username: String!) {\n  allQuestionsCount {\n    difficulty\n    count\n  }\n  matchedUser(username: $username) {\n    submitStats {\n      acSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n      totalSubmissionNum {\n        difficulty\n        count\n        submissions\n      }\n    }\n  }\n}\n    ",
                variables: { "username": `${username}` }
            })
            const requestOptions = {
                method: "POST",
                headers: myHeaders,
                body: graphql,
            };
            const response = await fetch(proxyUrl+targetUrl, requestOptions);
            
            if (!response.ok){
                throw new Error("Unable to fetch user details");
            }
            const data = await response.json();
            console.log("Logging data: ", data);
            

        }
        catch(error) {
            statsContainer.innerHTML = '<p>No data found</p>';
        }
        finally{

        }
    }

    //to fetch value from username box
    searchButton.addEventListener('click', function(){
        const username = userNameInput.value;
        console.log("Username is: ",username);
        if (validateUsername(username)){
            fetchUserDetails(username);
        }
    })



})