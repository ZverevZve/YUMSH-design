const gallery = document.querySelector('.gallery');
const photos = [...gallery.querySelectorAll('.welcome, img')];
let current = 0;
function showPhoto(index) {
    current = (index + photos.length) % photos.length;
    photos.forEach((photo, i) => {
        photo.classList.toggle('active', i === current);
        photo.setAttribute('aria-hidden', String(i !== current));
    });
    gallery.querySelector('output').textContent = (current + 1) + ' / ' + photos.length;
}
showPhoto(0);
gallery.querySelector('.prev').onclick = () => showPhoto(current - 1);
gallery.querySelector('.next').onclick = () => showPhoto(current + 1);
let startX;
gallery.addEventListener('touchstart', e => startX = e.touches[0].clientX, {passive:true});
gallery.addEventListener('touchend', e => {
    const distance = e.changedTouches[0].clientX - startX;
    if (Math.abs(distance) > 50) showPhoto(current - Math.sign(distance));
});


