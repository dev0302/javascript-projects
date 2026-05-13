const countValue = document.querySelector(".counter");

const increment = () => {
    // const value = countValue.innertext; //it will take value in the form of string, to convert that into interger.....

    // Get the value form UI
    let value = parseInt(countValue.innerText);

    // Increment value
    value = value+1;

    //set the value into UI
    countValue.innerText = value;
};

const decrement = () =>{

    let value = parseInt(countValue.innerText);

    value = value-1;

    countValue.innerText = value;
}