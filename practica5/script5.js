document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('contactForm');
    const modalOverlay = document.getElementById('modalOverlay');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');
    const confettiContainer = document.body;

    // Simple email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Attach listeners to inputs for real-time validation
    nameInput.addEventListener('input', () => validateField(nameInput, nameInput.value.trim() !== '', 'El nombre no puede estar vacío.'));
    emailInput.addEventListener('input', () => validateField(emailInput, emailRegex.test(emailInput.value), 'El correo electrónico no es válido.'));
    messageInput.addEventListener('input', () => validateField(messageInput, messageInput.value.trim() !== '', 'El mensaje no puede estar vacío.'));

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;
        
        // Final validation on submit
        if (!validateField(nameInput, nameInput.value.trim() !== '', 'El nombre no puede estar vacío.')) isValid = false;
        if (!validateField(emailInput, emailRegex.test(emailInput.value), 'El correo electrónico no es válido.')) isValid = false;
        if (!validateField(messageInput, messageInput.value.trim() !== '', 'El mensaje no puede estar vacío.')) isValid = false;

        if (isValid) {
            showModal();
            createConfetti();
            form.reset();
        }
    });

    function validateField(inputElement, condition, errorMessage) {
        const errorSpan = inputElement.nextElementSibling;
        if (!condition) {
            errorSpan.textContent = errorMessage;
            errorSpan.classList.remove('hidden');
            return false;
        } else {
            errorSpan.classList.add('hidden');
            return true;
        }
    }

    window.showModal = function() {
        modalOverlay.classList.add('show');
    }

    window.hideModal = function() {
        modalOverlay.classList.remove('show');
    }

    function createConfetti() {
        for (let i = 0; i < 50; i++) { // Generate more confetti for a better effect
            const confetti = document.createElement('div');
            confetti.classList.add('confetti');
            
            const size = Math.random() * 8 + 5;
            confetti.style.width = `${size}px`;
            confetti.style.height = `${size}px`;

            confetti.style.left = `${Math.random() * 100}vw`;
            confetti.style.animationDelay = `${Math.random() * 1}s`;
            confetti.style.animationDuration = `${Math.random() * 3 + 2}s`;
            confetti.style.animationName = 'fall';
            confetti.style.transform = `rotate(${Math.random() * 360}deg)`;

            confettiContainer.appendChild(confetti);

            // Clean up confetti elements after animation
            confetti.addEventListener('animationend', () => confetti.remove());
        }
    }
});

