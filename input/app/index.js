$(function(){
    console.log($("body"));
    $("body").html('不知道');
    DB.setItem('test','你测测');
    console.log(DB.getItem('test'));
});