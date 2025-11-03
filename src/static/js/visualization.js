// Utility functions and constants
const colorScale = {
    "self": "#2ecc71",
    "family": "#3498db",
    "friend": "#e74c3c",
    "work": "#f1c40f",
    "connection": "#16a085",
    "family_friend": "#9b59b6"
};

function processData(data) {
    if (!data || !data.nodes || !Array.isArray(data.nodes)) {
        console.error("Invalid data format:", data);
        return null;
    }

    // Find the root node (node with no parent)
    const rootNode = data.nodes.find(node => node.parent_id === null);
    if (!rootNode) {
        console.error("No root node found in data");
        return null;
    }

    console.log("Root node found:", rootNode);

    // Create a map of all nodes for easy lookup
    const nodeMap = {};
    data.nodes.forEach(node => {
        nodeMap[node.id] = { ...node, children: [] };
    });

    // Build the tree structure
    data.nodes.forEach(node => {
        if (node.parent_id !== null && nodeMap[node.parent_id]) {
            nodeMap[node.parent_id].children.push(nodeMap[node.id]);
        }
    });

    console.log("Processed tree data:", nodeMap[rootNode.id]);
    return nodeMap[rootNode.id];
}

function createVisualization(data) {
    console.log("Creating visualization with data:", data);
    
    // Clear any existing visualization
    d3.select("#visualization").html("");
    
    // Process the data into hierarchical format
    const hierarchyData = processData(data);
    if (!hierarchyData) {
        console.error("Failed to process data");
        return;
    }

    // Set up dimensions
    const width = document.getElementById("visualization").clientWidth;
    const height = document.getElementById("visualization").clientHeight;
    const margin = { top: 60, right: 120, bottom: 60, left: 120 };

    // Create the SVG container
    const svg = d3.select("#visualization")
        .append("svg")
        .attr("width", width)
        .attr("height", height);

    // Add a background rectangle for better zoom interaction
    svg.append("rect")
        .attr("width", width)
        .attr("height", height)
        .attr("fill", "#f8f9fa");

    // Add legend
    const legend = svg.append("g")
        .attr("class", "legend")
        .attr("transform", `translate(20, 20)`);

    const legendData = [
        { id: 'self', label: 'Self' },
        { id: 'family', label: 'Family' },
        { id: 'friend', label: 'Friends' },
        { id: 'work', label: 'Work' },
        { id: 'connection', label: 'Connection' },
        { id: 'family_friend', label: 'Family Friends' }
    ];

    const legendItems = legend.selectAll(".legend-item")
        .data(legendData)
        .enter()
        .append("g")
        .attr("class", "legend-item")
        .attr("transform", (d, i) => `translate(0, ${i * 25})`);

    // Add colored circles
    legendItems.append("circle")
        .attr("r", 6)
        .style("fill", d => colorScale[d.id]);

    // Add text labels
    legendItems.append("text")
        .attr("x", 15)
        .attr("y", 5)
        .style("font-size", "12px")
        .style("font-family", "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif")
        .style("fill", "#2c3e50")
        .text(d => d.label);

    const g = svg.append("g")
        .attr("class", "everything")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    // Create the root node
    const root = d3.hierarchy(hierarchyData);

    // Use nodeSize for fixed spacing regardless of node count
    const treeLayout = d3.tree()
        .nodeSize([60, 200])  // Reduced vertical spacing, kept horizontal spacing
        .separation((a, b) => {
            // If nodes are at depth 1 (direct children of root), use more spacing
            if (a.depth === 1 && b.depth === 1) {
                return 2.5; // Even more space between main branches
            }
            
            // If nodes share the same parent, keep them very close
            if (a.parent === b.parent) {
                return 0.5; // Much tighter grouping for siblings
            }
            
            // If nodes are at different depths or different branches
            return 1.8; // Increased spacing between different groups to compensate for tighter clusters
        });

    // Apply the layout
    treeLayout(root);

    // After layout, adjust positions to fit within margins and center the tree
    let minX = Infinity;
    let maxX = -Infinity;
    let maxDepth = 0;

    // Find the bounds of the tree
    root.each(d => {
        minX = Math.min(minX, d.x);
        maxX = Math.max(maxX, d.x);
        maxDepth = Math.max(maxDepth, d.depth);
    });

    // Shift nodes to center them vertically and add margins
    root.each(d => {
        // Center vertically and add top margin
        d.x = d.x - minX + margin.top;
        // Add left margin for horizontal position
        d.y = d.y + margin.left;
    });

    // Create links
    const links = g.selectAll(".link")
        .data(root.links())
        .enter()
        .append("path")
        .attr("class", "link")
        .attr("d", d3.linkHorizontal()
            .x(d => d.y)
            .y(d => d.x));

    // Create nodes group
    const nodes = g.selectAll(".node")
        .data(root.descendants())
        .enter()
        .append("g")
        .attr("class", "node")
        .attr("transform", d => `translate(${d.y},${d.x})`)
        .call(d3.drag()
            .on("start", dragStarted)
            .on("drag", dragged)
            .on("end", dragEnded));
            
    // Drag handlers
    let draggedNode = null;
    let potentialParent = null;
    
    function dragStarted(event, d) {
        if (d.data.id === "1") return; // Prevent dragging root node
        draggedNode = d;
        d3.select(this).raise().classed("dragging", true);
    }
    
    function dragged(event, d) {
        if (d.data.id === "1") return; // Prevent dragging root node
        
        const dx = event.x - d.y;
        const dy = event.y - d.x;
        
        // Move the dragged node
        d3.select(this)
            .attr("transform", `translate(${d.y + dx},${d.x + dy})`);
            
        // Find potential new parent
        const mouseX = event.x;
        const mouseY = event.y;
        
        potentialParent = null;
        nodes.each(function(n) {
            if (n === d || n === d.parent) return; // Skip self and current parent
            
            const nodeX = n.y;
            const nodeY = n.x;
            const distance = Math.sqrt(
                Math.pow(mouseX - nodeX, 2) + 
                Math.pow(mouseY - nodeY, 2)
            );
            
            if (distance < 50) { // Within 50 pixels
                potentialParent = n;
                d3.select(this).select("circle").classed("potential-parent", true);
            } else {
                d3.select(this).select("circle").classed("potential-parent", false);
            }
        });
    }
    
    function dragEnded(event, d) {
        if (d.data.id === "1") return; // Prevent dragging root node
        
        d3.select(this).classed("dragging", false);
        nodes.selectAll("circle").classed("potential-parent", false);
        
        if (potentialParent && potentialParent !== d.parent) {
            // Update the parent
            updateNodeParent(d.data.id, potentialParent.data.id);
        } else {
            // Reset position if no new parent
            d3.select(this)
                .transition()
                .duration(300)
                .attr("transform", `translate(${d.y},${d.x})`);
        }
        
        draggedNode = null;
        potentialParent = null;
    }

    // Add circles to nodes
    nodes.append("circle")
        .attr("r", 10)
        .style("fill", d => colorScale[d.data.classification])
        .style("stroke", "#ffffff")
        .style("stroke-width", "2px");
        
    // Add delete buttons (except for root node)
    nodes.filter(d => d.data.id !== "1") // Don't add delete button to root node
        .append("circle")
        .attr("class", "delete-button")
        .attr("r", 6)
        .attr("cx", 15)
        .attr("cy", -15)
        .style("fill", "#e74c3c")
        .style("cursor", "pointer")
        .style("opacity", 0)
        .on("click", function(event, d) {
            event.stopPropagation();
            if (confirm(`Are you sure you want to delete ${d.data.name} and all its connections?`)) {
                deleteNode(d.data.id);
            }
        });

    // Add edit button
    nodes.append("circle")
        .attr("class", "edit-button")
        .attr("r", 6)
        .attr("cx", -15)
        .attr("cy", -15)
        .style("fill", "#f1c40f")
        .style("cursor", "pointer")
        .style("opacity", 0)
        .on("click", function(event, d) {
            event.stopPropagation();
            const newName = prompt("Enter new name:", d.data.name);
            if (newName && newName.trim() !== "" && newName !== d.data.name) {
                renameNode(d.data.id, newName.trim());
            }
        });

    // Add X symbol to delete buttons
    nodes.filter(d => d.data.id !== "1")
        .append("text")
        .attr("class", "delete-icon")
        .attr("x", 15)
        .attr("y", -15)
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "central")
        .style("font-size", "10px")
        .style("fill", "white")
        .style("pointer-events", "none")
        .style("opacity", 0)
        .text("×");

    // Add labels to nodes
    nodes.append("text")
        .attr("dy", "0.31em")
        .attr("x", d => d.children ? -15 : 15)
        .style("text-anchor", d => d.children ? "end" : "start")
        .style("font-family", "Arial, sans-serif")
        .style("font-size", "12px")
        .text(d => d.data.name)
        .clone(true)
        .lower()
        .attr("stroke", "white")
        .attr("stroke-width", 3);

    // Add tooltips
    nodes.append("title")
        .text(d => `${d.data.name} (${d.data.classification})`);

    // Add zoom behavior
    const zoom = d3.zoom()
        .scaleExtent([0.5, 2])
        .on("zoom", (event) => {
            g.attr("transform", event.transform);
        });

    svg.call(zoom)
        .call(zoom.transform, d3.zoomIdentity.translate(margin.left, margin.top));

    // Add hover effects
    nodes
        .on("mouseover", function(event, d) {
            // Highlight the current node
            d3.select(this).select("circle:not(.delete-button):not(.edit-button)")
                .transition()
                .duration(200)
                .attr("r", 15);

            // Show delete and edit buttons
            d3.select(this).select(".delete-button")
                .transition()
                .duration(200)
                .style("opacity", 1);
            
            d3.select(this).select(".edit-button")
                .transition()
                .duration(200)
                .style("opacity", 1);

            // Highlight connected links
            links.style("stroke-width", l => 
                (l.source === d || l.target === d) ? "3px" : "1px");

            // Highlight connected nodes
            nodes.select("circle:not(.delete-button):not(.edit-button)")
                .style("stroke-width", n => 
                    (n === d || n.parent === d || d.parent === n) ? "4px" : "2px");
        })
        .on("mouseout", function(event, d) {
            // Reset current node
            d3.select(this).select("circle:not(.delete-button):not(.edit-button)")
                .transition()
                .duration(200)
                .attr("r", 10);

            // Hide delete and edit buttons
            d3.select(this).select(".delete-button")
                .transition()
                .duration(200)
                .style("opacity", 0);
            
            d3.select(this).select(".edit-button")
                .transition()
                .duration(200)
                .style("opacity", 0);

            // Reset links
            links.style("stroke-width", "1px");

            // Reset all nodes
            nodes.select("circle:not(.delete-button):not(.edit-button)")
                .style("stroke-width", "2px");
        });
}

// Global variable to store nodes data
let nodesData = [];

// Function to setup parent search functionality
function setupParentSearch(data) {
    nodesData = data.nodes;
    const parentSearchContainer = document.getElementById('parent_search_container');
    const parentIdInput = document.getElementById('parent_id');
    const classificationSelect = document.getElementById('classification');
    
    // Create and setup search input if it doesn't exist
    if (!document.getElementById('parent_search')) {
        const searchInput = document.createElement('input');
        searchInput.type = 'text';
        searchInput.id = 'parent_search';
        searchInput.placeholder = 'Search for parent node...';
        searchInput.className = 'form-control mb-2';
        
        const resultsDiv = document.createElement('div');
        resultsDiv.id = 'search_results';
        resultsDiv.style.display = 'none';
        resultsDiv.style.position = 'absolute';
        resultsDiv.style.width = '100%';
        resultsDiv.style.maxHeight = '200px';
        resultsDiv.style.overflowY = 'auto';
        resultsDiv.style.backgroundColor = 'white';
        resultsDiv.style.border = '1px solid #ced4da';
        resultsDiv.style.borderRadius = '4px';
        resultsDiv.style.zIndex = '1000';
        
        parentSearchContainer.innerHTML = '';
        parentSearchContainer.appendChild(searchInput);
        parentSearchContainer.appendChild(resultsDiv);
        
        // Add event listeners
        searchInput.addEventListener('input', debounce(function(e) {
            const searchTerm = e.target.value.toLowerCase();
            const results = nodesData.filter(node => 
                node.name.toLowerCase().includes(searchTerm)
            );
            
            showSearchResults(results, resultsDiv, searchInput, parentIdInput);
        }, 300));
        
        // Hide results when clicking outside
        document.addEventListener('click', function(e) {
            if (!parentSearchContainer.contains(e.target)) {
                resultsDiv.style.display = 'none';
            }
        });
    }

    // Restore last used classification
    const lastUsedClassification = localStorage.getItem('lastUsedClassification');
    if (lastUsedClassification && classificationSelect) {
        const exists = Array.from(classificationSelect.options)
            .some(option => option.value === lastUsedClassification);
        if (exists) {
            classificationSelect.value = lastUsedClassification;
        }
    }
}

// Debounce function to limit how often the search runs
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Function to display search results
function showSearchResults(results, resultsDiv, searchInput, parentIdInput) {
    if (results.length === 0 || searchInput.value.trim() === '') {
        resultsDiv.style.display = 'none';
        return;
    }
    
    resultsDiv.innerHTML = '';
    results.forEach(node => {
        const div = document.createElement('div');
        div.className = 'p-2 hover-bg';
        div.style.cursor = 'pointer';
        div.style.borderBottom = '1px solid #eee';
        div.innerHTML = `<strong>${node.name}</strong> (${node.classification})`;
        
        div.addEventListener('mouseover', () => {
            div.style.backgroundColor = '#f8f9fa';
        });
        div.addEventListener('mouseout', () => {
            div.style.backgroundColor = 'white';
        });
        
        div.addEventListener('click', () => {
            if (node.id) {  // Only set if we have a valid ID
                searchInput.value = node.name;
                parentIdInput.value = node.id;
                resultsDiv.style.display = 'none';
            }
        });
        
        resultsDiv.appendChild(div);
    });
    
    resultsDiv.style.display = 'block';
}

// Function to delete a node
function deleteNode(nodeId) {
    fetch(`/api/nodes/${nodeId}`, {
        method: 'DELETE'
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            throw new Error(data.error);
        }
        // Refresh visualization after successful deletion
        refreshVisualization();
    })
    .catch(error => {
        console.error('Error:', error);
        alert(`Error deleting node: ${error.message}`);
    });
}

// Function to rename a node
function renameNode(nodeId, newName) {
    fetch(`/api/nodes/${nodeId}/rename`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: newName })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            throw new Error(data.error);
        }
        // Refresh visualization after successful rename
        refreshVisualization();
    })
    .catch(error => {
        console.error('Error:', error);
        alert(`Error renaming node: ${error.message}`);
    });
}

// Function to update node's parent
function updateNodeParent(nodeId, newParentId) {
    fetch(`/api/nodes/${nodeId}/move`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ parent_id: newParentId })
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            throw new Error(data.error);
        }
        // Refresh visualization after successful move
        refreshVisualization();
    })
    .catch(error => {
        console.error('Error:', error);
        alert(`Error moving node: ${error.message}`);
    });
}

// Function to refresh the visualization
function refreshVisualization() {
    fetch("/api/data")
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log("Received data:", data);
            createVisualization(data);
            setupParentSearch(data);
        })
        .catch(error => {
            console.error("Error loading the visualization:", error);
            d3.select("#visualization")
                .append("div")
                .style("color", "red")
                .style("padding", "20px")
                .text(`Error loading visualization: ${error.message}`);
        });
}

// Handle form submission
document.getElementById('newNodeForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('name').value,
        classification: document.getElementById('classification').value,
        parent_id: document.getElementById('parent_id').value
    };
    
    // Save the selected values to localStorage
    localStorage.setItem('lastUsedClassification', formData.classification);
    localStorage.setItem('lastUsedParentId', formData.parent_id);
    
    fetch('/api/nodes', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
    })
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            throw new Error(data.error);
        }
        // Reset only the name field
        document.getElementById('name').value = '';
        // Don't reset classification and parent_id to keep them persistent
        // Refresh visualization
        refreshVisualization();
    })
    .catch(error => {
        console.error('Error:', error);
        alert(`Error adding new connection: ${error.message}`);
    });
});

// Initial load
refreshVisualization();
