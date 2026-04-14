function formSubmit(){

    var myOutput = '';
    var errors = ''; 
    
    var name = document.getElementById('name').value;
    var email = document.getElementById('email').value;
    var postcode = document.getElementById('postcode').value;
    var phone = document.getElementById('phone').value;
    var campus = document.getElementById('campus').value;
    var tickets = document.getElementById('tickets').value;
    tickets = parseInt(tickets);

    var lunch = document.getElementsByName('lunch'); 
    

    var lunch_index = -1; 
 
  
    for(var i = 0; i< lunch.length; i++){
        if(lunch[i].checked){
            lunch_index = i; 
            break;
        }
    }

    if(lunch_index > -1){
        lunch = lunch[lunch_index].value;
    }
    else{
        errors += 'You did not select any value for lunch<br/>';
    }


    var postcoderegex = /^[A-Z][0-9][A-Z]\s[0-9][A-Z][0-9]$/;

    postcode = postcode.toUpperCase(); 

    if(postcoderegex.test(postcode)){ 
        errors += ''; 
    }
    else{
        errors += 'Post code is not in correct format <br/>'; 
    }

    var phoneregex = /^\(?(\d{3})\)?[\.\-\/\s]?(\d{3})[\.\-\/\s]?(\d{4})$/;

    if(phoneregex.test(phone)){ 
        errors += ''; 
    }
    else{
        errors += 'Phone is not in correct format <br/>'; 
    }

    if(errors.trim() != ''){ 
        document.getElementById('errors').innerHTML = errors + '-- Please fix the above errors --';
        document.getElementById('errors').style.border = '2px dashed white';
    }
    else{
        
        var cost = 0; 

        if(tickets > 0){
            cost = 100*tickets;
        }
        if(lunch == 'yes'){
            cost += 60;
        }

        tax = cost * 0.13;

        total = cost + tax;

        myOutput = `Name: ${name} <br>
                    Email: ${email} <br>
                    Lunch: ${lunch}<br>
                    Campus: ${campus}<br>
                    Sub Total: $${cost.toFixed(2)}<br>
                    Tax: $${tax.toFixed(2)}<br>
                    Total: $${total.toFixed(2)}<br>
                    `;
        document.getElementById('errors').innerHTML = '';
        document.getElementById('errors').style.border = '0px';
        document.getElementById('formResult').innerHTML = myOutput;
    }

    return false;
}