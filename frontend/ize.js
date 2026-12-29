//összemenő mottó:

window.onscroll = function() {scrollFunction()};

function scrollFunction() {
  if (document.body.scrollTop > 50 || document.documentElement.scrollTop > 50) {
    document.getElementById("motto-container").style.fontSize = "3rem";
  } else {
    document.getElementById("motto-container").style.fontSize = "4rem";
  }
}