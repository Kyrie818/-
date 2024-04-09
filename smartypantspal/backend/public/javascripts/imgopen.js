// -------------------圖片放大-----------------
var modal = document.getElementById('image-cover-modal');
var modalImg = document.getElementById("image-cover-image");



// When the user clicks on <span> (x), close the modal
modal.onclick = function() {
    this.classList.remove("model-shown");
}

function openimg(img){
    modal.classList.add("model-shown");
    num = img.dataset.img
    var inputs = document.querySelector('input[data-img='+num+']');
    
    
    if (inputs.files[0]==undefined){
        modalImg.src = img.src;
    }else{
        
        modalImg.src = URL.createObjectURL(inputs.files[0]);
        modalImg.onload = function () {
            window.URL.revokeObjectURL(this.src);
        }
    }

}
function openimg1(img){
    modal.classList.add("model-shown");
    num = img.dataset.imgindex
    var inputs = document.querySelector('input[data-imgindex='+num+']');
    
    
    if (inputs.files[0]==undefined){
        var imgg =document.querySelector('img[data-imgindex='+num+']');
        console.log(imgg)
        modalImg.src = imgg.src;
    }else{
        
        modalImg.src = URL.createObjectURL(inputs.files[0]);
        modalImg.onload = function () {
            window.URL.revokeObjectURL(this.src);
        }
    }

}
//-------------------------------------------