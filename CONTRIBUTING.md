# 🤝 Contributing to Smart Tourist Safety Monitoring System

Thank you for your interest in contributing! This guide will help you get started.

## 📋 Table of Contents
- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Submitting Changes](#submitting-changes)

## 🌟 Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help others learn and grow
- Maintain professional communication

## 🚀 Getting Started

### 1. Fork the Repository
```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/SIH.git
cd SIH

# Add upstream remote
git remote add upstream https://github.com/ORIGINAL_OWNER/SIH.git
```

### 2. Set Up Development Environment
```bash
# Run quick start
quick-start.bat  # Windows
./quick-start.sh # Linux/Mac

# Or follow SETUP.md for manual setup
```

### 3. Create a Branch
```bash
# Update main branch
git checkout main
git pull upstream main

# Create feature branch
git checkout -b feature/your-feature-name
# or
git checkout -b fix/bug-description
```

## 🔄 Development Workflow

### Branch Naming Convention
- `feature/` - New features (e.g., `feature/panic-button`)
- `fix/` - Bug fixes (e.g., `fix/location-accuracy`)
- `docs/` - Documentation (e.g., `docs/api-guide`)
- `refactor/` - Code refactoring (e.g., `refactor/database-queries`)
- `test/` - Adding tests (e.g., `test/ai-detector`)

### Commit Message Format
```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Formatting
- `refactor`: Code restructuring
- `test`: Adding tests
- `chore`: Maintenance

**Example:**
```
feat(mobile): add panic button component

- Implemented emergency alert button
- Added haptic feedback
- Integrated with backend API

Closes #123
```

## 📝 Coding Standards

### JavaScript/Node.js
```javascript
// Use ES6+ features
const calculateScore = (data) => {
  // Use descriptive variable names
  const safetyScore = data.score;
  
  // Add comments for complex logic
  // Calculate weighted average based on factors
  return safetyScore * 0.8 + timeScore * 0.2;
};

// Use async/await instead of callbacks
async function fetchData() {
  try {
    const result = await api.getData();
    return result;
  } catch (error) {
    logger.error('Error fetching data:', error);
    throw error;
  }
}
```

### Python
```python
# Follow PEP 8 style guide
def calculate_distance(lat1: float, lon1: float, 
                      lat2: float, lon2: float) -> float:
    """
    Calculate distance between two coordinates.
    
    Args:
        lat1: Latitude of first point
        lon1: Longitude of first point
        lat2: Latitude of second point
        lon2: Longitude of second point
        
    Returns:
        Distance in meters
    """
    # Use type hints
    # Add docstrings
    # Keep functions focused
    pass
```

### Solidity
```solidity
// Follow Solidity style guide
contract TouristIdentity {
    // Use NatSpec comments
    /// @notice Register a new tourist
    /// @param _touristId Unique identifier
    /// @return success Whether registration succeeded
    function registerTourist(bytes32 _touristId) 
        public 
        returns (bool success) 
    {
        // Check-Effects-Interactions pattern
        require(_touristId != bytes32(0), "Invalid ID");
        
        // State changes
        tourists[_touristId].isActive = true;
        
        // External calls last
        emit TouristRegistered(_touristId);
        return true;
    }
}
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test

# Run specific test
npm test -- tourist.test.js

# Coverage
npm test -- --coverage
```

### AI Engine Tests
```bash
cd ai-engine
pytest tests/

# Specific test
pytest tests/test_location_detector.py

# Coverage
pytest --cov=src tests/
```

### Mobile App Tests
```bash
cd mobile-app
npm test

# E2E tests
npm run test:e2e
```

### Writing Tests

**Backend (Jest):**
```javascript
describe('Safety Score Calculator', () => {
  test('should calculate correct score', () => {
    const calculator = new SafetyScoreCalculator();
    const result = calculator.calculateScore(mockData);
    expect(result.score).toBeGreaterThan(0);
    expect(result.level).toBe('SAFE');
  });
});
```

**AI Engine (pytest):**
```python
def test_location_dropoff_detector():
    detector = LocationDropoffDetector()
    result = detector.detect_anomaly(mock_location)
    assert result['is_anomaly'] == False
    assert result['score'] > -1
```

## 📤 Submitting Changes

### 1. Ensure Quality
```bash
# Run linter
npm run lint        # Backend/Mobile
pylint src/         # AI Engine

# Run tests
npm test            # Backend/Mobile
pytest tests/       # AI Engine

# Build successfully
npm run build       # Dashboard
docker-compose build # All services
```

### 2. Commit Changes
```bash
# Stage changes
git add .

# Commit with meaningful message
git commit -m "feat(backend): add tourist registration endpoint"

# Push to your fork
git push origin feature/your-feature-name
```

### 3. Create Pull Request

1. Go to GitHub repository
2. Click "New Pull Request"
3. Select your branch
4. Fill in PR template:

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings generated
```

### 4. Code Review Process

- Maintainers will review your PR
- Address feedback and make changes
- Push updates to same branch
- Once approved, PR will be merged

## 🎯 Areas to Contribute

### High Priority
- [ ] API endpoint implementations
- [ ] Mobile app UI screens
- [ ] Dashboard components
- [ ] Additional AI detectors
- [ ] Test coverage

### Medium Priority
- [ ] Documentation improvements
- [ ] Performance optimizations
- [ ] Security enhancements
- [ ] Accessibility features
- [ ] Internationalization

### Good First Issues
- [ ] Fix typos in documentation
- [ ] Add code comments
- [ ] Write unit tests
- [ ] Update README examples
- [ ] Improve error messages

## 📚 Resources

- [System Architecture](docs/architecture/system-architecture.md)
- [API Documentation](docs/api-specs/api-documentation.md)
- [Setup Guide](SETUP.md)
- [Build Status](BUILD_STATUS.md)

## 💬 Communication

- **Issues**: Use GitHub Issues for bugs and feature requests
- **Discussions**: Use GitHub Discussions for questions
- **Email**: dev@touristsafety.gov.in

## 🏆 Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Acknowledged in documentation

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to making tourism safer! 🙏
