export const MOCK_TUTORIALS = [
  {
    id: "python",
    title: "Python Basics",
    description: "Learn the fundamentals of Python programming, the bedrock of AI and Data Science.",
    chapters: [
      {
        id: "py-ch-1",
        title: "1. Python Introduction & Syntax",
        description: `
          <p>Python is a high-level, interpreted, general-purpose programming language. Created by Guido van Rossum and released in 1991, Python's design philosophy emphasizes code readability with its notable use of significant whitespace.</p>
          <p>Python syntax can be written directly in a Command Line or by creating a file with the <code>.py</code> extension and running it.</p>
          <h4>Python Indentation</h4>
          <p>Indentation refers to the spaces at the beginning of a code line. Where in other programming languages the indentation in code is for readability only, the indentation in Python is very important. Python uses indentation to indicate a block of code.</p>
        `,
        codeExample: `# Python uses print() to output text
print("Hello, World!")

# Indentation example
if 5 > 2:
    print("Five is greater than two!")
`,
        expectedOutput: "Hello, World!\nFive is greater than two!",
        explanation: "The print() function prints the specified message to the screen. The conditional 'if' statement requires indentation to define which block of code to run."
      },
      {
        id: "py-ch-2",
        title: "2. Variables & Dynamic Types",
        description: `
          <p>Variables are containers for storing data values. Unlike other languages, Python has no command for declaring a variable; a variable is created the moment you first assign a value to it.</p>
          <p>Python variables do not need to be declared with any particular type, and can even change type after they have been set.</p>
        `,
        codeExample: `# Assigning values to variables
x = 5
name = "Aetheria"

print(x)
print(name)

# Variable type re-assignment
x = "Now I am a string"
print(x)
`,
        expectedOutput: "5\nAetheria\nNow I am a string",
        explanation: "Variable x starts as an integer (5), then gets reassigned to a string text. Python handles this casting dynamically."
      },
      {
        id: "py-ch-3",
        title: "3. Functions & Scope",
        description: `
          <p>A function is a block of code which only runs when it is called. You can pass data, known as parameters, into a function. A function can return data as a result.</p>
          <p>In Python, a function is defined using the <code>def</code> keyword.</p>
        `,
        codeExample: `# Defining a function with arguments
def greet_user(username, greeting="Welcome"):
    return f"{greeting}, {username}!"

# Calling the function
message = greet_user("Developer")
print(message)

# Calling with custom greeting
message_custom = greet_user("Elena", "Hello")
print(message_custom)
`,
        expectedOutput: "Welcome, Developer!\nHello, Elena!",
        explanation: "The def keyword starts the function. Parameters can have default values (like greeting='Welcome'). The return statement returns the formatted string."
      }
    ]
  },
  {
    id: "ml",
    title: "Machine Learning Foundations",
    description: "Master supervised learning, predictive analysis, and linear regression models.",
    chapters: [
      {
        id: "ml-ch-1",
        title: "1. Introduction to Machine Learning",
        description: `
          <p>Machine Learning (ML) is a branch of artificial intelligence (AI) and computer science which focuses on the use of data and algorithms to imitate the way that humans learn, gradually improving its accuracy.</p>
          <p>In general, ML algorithms can be divided into three categories:</p>
          <ul>
            <li><strong>Supervised Learning:</strong> Training data includes labels (e.g., predicting house prices based on features).</li>
            <li><strong>Unsupervised Learning:</strong> Data is unlabeled; algorithms group items by similarity (Clustering).</li>
            <li><strong>Reinforcement Learning:</strong> Agents learn by trial-and-error using a reward feedback system.</li>
          </ul>
        `,
        codeExample: `# A mock dataset representing oranges and apples
# Features: [Weight in grams, Texture (1 = smooth, 0 = bumpy)]
dataset = [
    {"features": [150, 1], "label": "Orange"},
    {"features": [130, 1], "label": "Orange"},
    {"features": [170, 0], "label": "Apple"},
    {"features": [160, 0], "label": "Apple"}
]

# Simple rule-based classifier based on texture
def classify(item):
    # If bumpy, label Apple, else Orange
    if item["features"][1] == 0:
        return "Predicted: Apple"
    return "Predicted: Orange"

# Classifying a new fruit: bumpy fruit, weighing 165g
new_fruit = {"features": [165, 0]}
print(classify(new_fruit))
`,
        expectedOutput: "Predicted: Apple",
        explanation: "This code simulates supervised classification. Using a feature (texture), it determines whether a given data point belongs to the Apple class or Orange class."
      },
      {
        id: "ml-ch-2",
        title: "2. Linear Regression & Predictions",
        description: `
          <p>Linear Regression is one of the most fundamental predictive algorithms in ML. It models the relationship between a dependent scalar variable <code>y</code> and one or more explanatory independent variables <code>x</code> by fitting a linear equation to observed data.</p>
          <p>The equation is standard algebra: <strong>y = mx + c</strong>, where <code>m</code> is the slope and <code>c</code> is the y-intercept.</p>
        `,
        codeExample: `# y = mx + c linear prediction model
# Let's say: house price (y) = 250 * size_sqft (x) + 50000

def predict_house_price(size_sqft):
    slope = 250
    intercept = 50000
    price = (slope * size_sqft) + intercept
    return price

# Predict price of a 1,200 sqft apartment
predicted_price = predict_house_price(1200)
print(f"Predicted price: \${predicted_price:,}")
`,
        expectedOutput: "Predicted price: $350,000",
        explanation: "By modeling house prices linearly, the function uses the size input to compute the expected price using slope-intercept arithmetic."
      }
    ]
  },
  {
    id: "ai",
    title: "AI & Neural Networks",
    description: "Dive into deep learning, nodes activations, and intelligent decision systems.",
    chapters: [
      {
        id: "ai-ch-1",
        title: "1. Intelligent Agents & Decisions",
        description: `
          <p>In Artificial Intelligence, an <strong>intelligent agent</strong> is an autonomous entity which observes its environment through sensors and directs its activity towards achieving goals through actuators.</p>
          <p>Agents range from simple reflex agents (if-then statements) to utility-based learning agents that adapt dynamically.</p>
        `,
        codeExample: `# Intelligent Agent reflex policy
class TemperatureAgent:
    def __init__(self, target_temp=22):
        self.target_temp = target_temp

    def act(self, current_temp):
        if current_temp > self.target_temp + 2:
            return "ACTUATOR: Turning on Cooling Fan"
        elif current_temp < self.target_temp - 2:
            return "ACTUATOR: Turning on Heating element"
        return "ACTUATOR: Idle (Optimal temp range)"

agent = TemperatureAgent()
print(agent.act(26))
print(agent.act(22))
`,
        expectedOutput: "ACTUATOR: Turning on Cooling Fan\nACTUATOR: Idle (Optimal temp range)",
        explanation: "The agent checks environmental sensors (temperature input) against its internal policy and commands the actuator accordingly."
      },
      {
        id: "ai-ch-2",
        title: "2. The Artificial Neuron (Perceptron)",
        description: `
          <p>An artificial neuron (Perceptron) is the building block of deep neural networks. It receives several inputs, multiplies them by their corresponding weights, sums them up, adds a bias term, and feeds the total through an <strong>activation function</strong> to determine the output.</p>
          <p>The activation function defines if a neuron fires or not. A popular function is the <strong>Sigmoid function</strong>, which maps inputs to values between 0 and 1.</p>
        `,
        codeExample: `# Simulated Sigmoid Activation Function
import math

def sigmoid(x):
    return 1 / (1 + math.exp(-x))

def perceptron(inputs, weights, bias):
    # Calculate weighted sum: sum(x * w) + bias
    weighted_sum = sum(i * w for i, w in zip(inputs, weights)) + bias
    # Pass through activation function
    return sigmoid(weighted_sum)

# Inputs: [0.5, 0.8], Weights: [0.4, -0.6], Bias: 0.1
output = perceptron([0.5, 0.8], [0.4, -0.6], 0.1)
print(f"Neuron firing value: {round(output, 4)}")
`,
        expectedOutput: "Neuron firing value: 0.4551",
        explanation: "The perceptron calculates its net input (-0.18) and passes it to the sigmoid function, outputting a value of ~0.455, meaning it did not meet the firing threshold of 0.5."
      }
    ]
  }
];
