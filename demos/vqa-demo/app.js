// VQA Application JavaScript

class VQAApp {
    constructor() {
        this.currentTab = 'image-vqa';
        this.uploadedImage = null;
        this.uploadedVideo = null;
        this.isProcessing = false;
        
        this.init();
    }

    init() {
        this.setupTabNavigation();
        this.setupImageUpload();
        this.setupVideoUpload();
        this.setupExampleQuestions();
        this.setupAnalyzeButtons();
    }

    // Tab Navigation
    setupTabNavigation() {
        const tabs = document.querySelectorAll('.nav__tab');
        const contents = document.querySelectorAll('.tab-content');

        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                const targetTab = e.target.dataset.tab;
                
                // Update active tab
                tabs.forEach(t => t.classList.remove('nav__tab--active'));
                e.target.classList.add('nav__tab--active');
                
                // Update active content
                contents.forEach(content => {
                    content.classList.remove('tab-content--active');
                });
                document.getElementById(targetTab).classList.add('tab-content--active');
                
                this.currentTab = targetTab;
            });
        });
    }

    // Image Upload Setup
    setupImageUpload() {
        const uploadZone = document.getElementById('image-upload-zone');
        const fileInput = document.getElementById('image-input');
        const preview = document.getElementById('image-preview');
        const previewImage = document.getElementById('preview-image');
        const removeBtn = document.getElementById('remove-image');

        // Click to upload - make sure this works
        uploadZone.addEventListener('click', (e) => {
            e.preventDefault();
            if (!this.uploadedImage) {
                fileInput.click();
            }
        });

        // Drag and drop
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = 'var(--color-primary)';
        });

        uploadZone.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = 'var(--color-border)';
        });

        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = 'var(--color-border)';
            
            const files = e.dataTransfer.files;
            if (files.length > 0 && files[0].type.startsWith('image/')) {
                this.handleImageUpload(files[0]);
            }
        });

        // File input change
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleImageUpload(e.target.files[0]);
            }
        });

        // Remove image
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.removeImage();
        });
    }

    handleImageUpload(file) {
        const preview = document.getElementById('image-preview');
        const previewImage = document.getElementById('preview-image');
        const uploadContent = document.querySelector('#image-upload-zone .upload-zone__content');
        const analyzeBtn = document.getElementById('analyze-image');

        const reader = new FileReader();
        reader.onload = (e) => {
            previewImage.src = e.target.result;
            uploadContent.style.display = 'none';
            preview.style.display = 'block';
            this.uploadedImage = file;
            this.updateAnalyzeButtonState();
        };
        reader.readAsDataURL(file);
    }

    removeImage() {
        const preview = document.getElementById('image-preview');
        const uploadContent = document.querySelector('#image-upload-zone .upload-zone__content');
        const fileInput = document.getElementById('image-input');
        const resultsArea = document.getElementById('image-results');

        preview.style.display = 'none';
        uploadContent.style.display = 'block';
        resultsArea.style.display = 'none';
        this.uploadedImage = null;
        fileInput.value = '';
        this.updateAnalyzeButtonState();
    }

    // Video Upload Setup
    setupVideoUpload() {
        const uploadZone = document.getElementById('video-upload-zone');
        const fileInput = document.getElementById('video-input');
        const preview = document.getElementById('video-preview');
        const previewVideo = document.getElementById('preview-video');
        const removeBtn = document.getElementById('remove-video');

        // Click to upload - make sure this works
        uploadZone.addEventListener('click', (e) => {
            e.preventDefault();
            if (!this.uploadedVideo) {
                fileInput.click();
            }
        });

        // Drag and drop
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = 'var(--color-primary)';
        });

        uploadZone.addEventListener('dragleave', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = 'var(--color-border)';
        });

        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = 'var(--color-border)';
            
            const files = e.dataTransfer.files;
            if (files.length > 0 && files[0].type.startsWith('video/')) {
                this.handleVideoUpload(files[0]);
            }
        });

        // File input change
        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleVideoUpload(e.target.files[0]);
            }
        });

        // Remove video
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.removeVideo();
        });
    }

    handleVideoUpload(file) {
        const preview = document.getElementById('video-preview');
        const previewVideo = document.getElementById('preview-video');
        const uploadContent = document.querySelector('#video-upload-zone .upload-zone__content');

        const url = URL.createObjectURL(file);
        previewVideo.src = url;
        uploadContent.style.display = 'none';
        preview.style.display = 'block';
        this.uploadedVideo = file;
        this.updateAnalyzeButtonState();
    }

    removeVideo() {
        const preview = document.getElementById('video-preview');
        const previewVideo = document.getElementById('preview-video');
        const uploadContent = document.querySelector('#video-upload-zone .upload-zone__content');
        const fileInput = document.getElementById('video-input');
        const resultsArea = document.getElementById('video-results');

        preview.style.display = 'none';
        uploadContent.style.display = 'block';
        previewVideo.src = '';
        resultsArea.style.display = 'none';
        this.uploadedVideo = null;
        fileInput.value = '';
        this.updateAnalyzeButtonState();
    }

    updateAnalyzeButtonState() {
        const imageBtn = document.getElementById('analyze-image');
        const videoBtn = document.getElementById('analyze-video');
        const imageQuestion = document.getElementById('image-question').value.trim();
        const videoQuestion = document.getElementById('video-question').value.trim();

        // Enable image analysis if image is uploaded and question is provided
        imageBtn.disabled = !(this.uploadedImage && imageQuestion);
        
        // Enable video analysis if video is uploaded and question is provided
        videoBtn.disabled = !(this.uploadedVideo && videoQuestion);
    }

    // Example Questions Setup
    setupExampleQuestions() {
        const exampleQuestions = document.querySelectorAll('.example-question');
        
        exampleQuestions.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const questionText = e.target.textContent;
                
                if (this.currentTab === 'image-vqa') {
                    const questionField = document.getElementById('image-question');
                    questionField.value = questionText;
                    this.updateAnalyzeButtonState();
                } else if (this.currentTab === 'video-vqa') {
                    const questionField = document.getElementById('video-question');
                    questionField.value = questionText;
                    this.updateAnalyzeButtonState();
                }
            });
        });

        // Update button state when questions are typed manually
        document.getElementById('image-question').addEventListener('input', () => {
            this.updateAnalyzeButtonState();
        });

        document.getElementById('video-question').addEventListener('input', () => {
            this.updateAnalyzeButtonState();
        });
    }

    // Analyze Buttons Setup
    setupAnalyzeButtons() {
        document.getElementById('analyze-image').addEventListener('click', () => {
            this.analyzeImage();
        });

        document.getElementById('analyze-video').addEventListener('click', () => {
            this.analyzeVideo();
        });
    }

    // Image Analysis
    async analyzeImage() {
        if (this.isProcessing) return;
        
        const question = document.getElementById('image-question').value.trim();
        if (!question || !this.uploadedImage) {
            alert('Please upload an image and enter a question.');
            return;
        }

        this.isProcessing = true;
        const analyzeBtn = document.getElementById('analyze-image');
        const resultsArea = document.getElementById('image-results');
        const processingSection = document.getElementById('image-processing');
        const answerSection = document.getElementById('image-answer');

        // Reset processing steps
        this.resetProcessingSteps('image');

        // Show results area and hide answer initially
        resultsArea.style.display = 'block';
        answerSection.style.display = 'none';
        
        // Disable button and show loading
        analyzeBtn.disabled = true;
        analyzeBtn.textContent = 'Processing...';

        // Scroll to results
        resultsArea.scrollIntoView({ behavior: 'smooth' });

        // Simulate processing steps
        await this.simulateProcessingSteps('image');

        // Generate answer
        const answer = this.generateImageAnswer(question);
        const confidence = Math.floor(Math.random() * 15) + 85; // 85-99%

        // Show answer
        document.getElementById('answer-result').textContent = answer;
        document.getElementById('confidence-value').textContent = `${confidence}%`;
        document.getElementById('confidence-fill').style.width = `${confidence}%`;
        
        // Show answer section with animation
        answerSection.style.display = 'block';
        setTimeout(() => {
            answerSection.scrollIntoView({ behavior: 'smooth' });
        }, 300);

        // Re-enable button
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = 'Analyze Image';
        this.isProcessing = false;
    }

    // Video Analysis
    async analyzeVideo() {
        if (this.isProcessing) return;
        
        const question = document.getElementById('video-question').value.trim();
        if (!question || !this.uploadedVideo) {
            alert('Please upload a video and enter a question.');
            return;
        }

        this.isProcessing = true;
        const analyzeBtn = document.getElementById('analyze-video');
        const resultsArea = document.getElementById('video-results');
        const answerSection = document.getElementById('video-answer');

        // Reset processing steps
        this.resetProcessingSteps('video');

        // Show results area and hide answer initially
        resultsArea.style.display = 'block';
        answerSection.style.display = 'none';
        
        // Disable button and show loading
        analyzeBtn.disabled = true;
        analyzeBtn.textContent = 'Processing...';

        // Scroll to results
        resultsArea.scrollIntoView({ behavior: 'smooth' });

        // Show frame extraction first
        await this.simulateFrameExtraction();

        // Simulate processing steps
        await this.simulateProcessingSteps('video');

        // Generate answer
        const answer = this.generateVideoAnswer(question);
        const confidence = Math.floor(Math.random() * 12) + 88; // 88-99%

        // Show answer
        document.getElementById('video-answer-result').textContent = answer;
        document.getElementById('video-confidence-value').textContent = `${confidence}%`;
        document.getElementById('video-confidence-fill').style.width = `${confidence}%`;
        
        // Show answer section with animation
        answerSection.style.display = 'block';
        setTimeout(() => {
            answerSection.scrollIntoView({ behavior: 'smooth' });
        }, 300);

        // Re-enable button
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = 'Analyze Video';
        this.isProcessing = false;
    }

    // Reset Processing Steps
    resetProcessingSteps(type) {
        const steps = document.querySelectorAll(`#${type}-processing .processing-step`);
        steps.forEach(step => {
            step.classList.remove('active', 'completed');
        });
    }

    // Simulate Processing Steps
    async simulateProcessingSteps(type) {
        const steps = document.querySelectorAll(`#${type}-processing .processing-step`);
        
        for (let i = 0; i < steps.length; i++) {
            const step = steps[i];
            
            // Make step active
            step.classList.add('active');
            
            // Wait for step completion (1.5-2.5 seconds per step)
            await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));
            
            // Mark as completed
            step.classList.remove('active');
            step.classList.add('completed');
            
            // Small delay between steps
            await new Promise(resolve => setTimeout(resolve, 200));
        }
    }

    // Simulate Frame Extraction for Video
    async simulateFrameExtraction() {
        const frameGrid = document.getElementById('frame-grid');
        frameGrid.innerHTML = '';
        
        // Create 8 frame placeholders
        for (let i = 0; i < 8; i++) {
            const frame = document.createElement('div');
            frame.className = 'frame-item';
            frame.textContent = `Frame ${i + 1}`;
            frameGrid.appendChild(frame);
        }

        // Animate frame analysis with delays
        for (let i = 0; i < 8; i++) {
            await new Promise(resolve => setTimeout(resolve, 300));
            
            const frame = frameGrid.children[i];
            frame.classList.add('analyzing');
            
            // Complete frame analysis
            setTimeout(() => {
                frame.classList.remove('analyzing');
                frame.style.backgroundColor = 'var(--color-bg-3)';
                frame.style.color = 'var(--color-text)';
            }, 800);
        }

        // Wait for all frames to complete
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Generate Image Answer
    generateImageAnswer(question) {
        const questionLower = question.toLowerCase();
        
        // More specific pattern matching
        if (questionLower.includes('object') || questionLower.includes('visible') || questionLower.includes('see')) {
            const objects = ['a person', 'a chair', 'a table', 'a car', 'trees', 'a building', 'books', 'a laptop', 'a coffee cup', 'a dog', 'a ball', 'grass'];
            const selectedObjects = objects.sort(() => 0.5 - Math.random()).slice(0, 2 + Math.floor(Math.random() * 2));
            return `I can see ${selectedObjects.join(', ')} in this image.`;
        }
        
        if (questionLower.includes('color')) {
            const colors = ['blue with white accents', 'red with yellow elements', 'primarily green with brown details', 'black and silver tones', 'warm brown colors', 'bright yellow', 'deep purple'];
            return `The main subject appears to be ${colors[Math.floor(Math.random() * colors.length)]}.`;
        }
        
        if (questionLower.includes('people') || questionLower.includes('person')) {
            const counts = ['1 person', '2 people', '3 people', 'several people'];
            return `There are ${counts[Math.floor(Math.random() * counts.length)]} visible in this image.`;
        }
        
        if (questionLower.includes('setting') || questionLower.includes('location') || questionLower.includes('where')) {
            const settings = ['a park or outdoor recreational area', 'an indoor office or workspace', 'a kitchen or dining area', 'a street or urban environment', 'a living room', 'a garden or backyard'];
            return `This appears to be taken in ${settings[Math.floor(Math.random() * settings.length)]}.`;
        }
        
        if (questionLower.includes('activity') || questionLower.includes('doing') || questionLower.includes('action')) {
            const activities = ['reading or studying', 'cooking or preparing food', 'playing a sport or game', 'walking or exercising', 'working on a computer', 'having a conversation'];
            return `The person appears to be ${activities[Math.floor(Math.random() * activities.length)]}.`;
        }

        // Default comprehensive answer
        return `Based on my analysis of the image, I can identify various elements including objects, people, and environmental features that suggest this is a typical everyday scene with meaningful content.`;
    }

    // Generate Video Answer
    generateVideoAnswer(question) {
        const questionLower = question.toLowerCase();
        
        if (questionLower.includes('action') || questionLower.includes('doing')) {
            const actions = ['walking and then sitting down', 'cooking and preparing a meal', 'playing with objects', 'exercising or doing physical activities', 'working on a task', 'interacting with others'];
            return `The person is ${actions[Math.floor(Math.random() * actions.length)]} throughout the video sequence.`;
        }
        
        if (questionLower.includes('end') || questionLower.includes('final') || questionLower.includes('conclusion')) {
            const endings = ['the person waves and walks away from the camera', 'the subject completes their task successfully', 'someone else enters the scene', 'the main activity comes to a natural conclusion', 'the person puts away their materials'];
            return `At the end, ${endings[Math.floor(Math.random() * endings.length)]}.`;
        }
        
        if (questionLower.includes('object') || questionLower.includes('appear') || questionLower.includes('throughout')) {
            const objects = ['a table, chairs, and various household items', 'cars, trees, and street furniture', 'tools and equipment', 'books, papers, and writing materials', 'kitchen utensils and ingredients'];
            return `Throughout the video, I can see ${objects[Math.floor(Math.random() * objects.length)]} consistently appearing.`;
        }
        
        if (questionLower.includes('sequence') || questionLower.includes('events') || questionLower.includes('order')) {
            const sequences = ['someone enters the scene, then interacts with objects, and finally leaves', 'preparation, main activity, and cleanup phases', 'setup, execution, and completion', 'introduction, development, and resolution'];
            return `The sequence shows ${sequences[Math.floor(Math.random() * sequences.length)]}.`;
        }
        
        if (questionLower.includes('subject') && (questionLower.includes('doing') || questionLower.includes('main'))) {
            const activities = ['engaged in a continuous activity that requires focus', 'completing a task that involves multiple steps', 'interacting with their environment purposefully', 'performing actions that suggest a specific goal'];
            return `The main subject is ${activities[Math.floor(Math.random() * activities.length)]}.`;
        }

        // Default comprehensive answer for video
        return `The video shows a coherent sequence of temporal events with clear relationships between different actions and interactions throughout the timeline.`;
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new VQAApp();
});

// Performance monitoring
if ('performance' in window) {
    window.addEventListener('load', () => {
        const loadTime = performance.now();
        console.log(`VQA App loaded in ${loadTime.toFixed(2)}ms`);
    });
}