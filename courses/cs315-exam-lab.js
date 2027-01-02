/* CPSC 315 cumulative practice, local progress, and C drafting. */
'use strict';
function installCs315ExamLab() {
  // Rows can end with extra options, a review topic ID, and question code.
  const rows = [
    ['Big O','Direct access to array element a[2] is…','O(1)','O(n)','Indexing is constant time.'],
    ['Big O','A single loop from 0 to n-1 is…','O(n)','O(1)','The loop visits n items.',undefined,undefined,
`for (int i = 0; i < n; i++) {
    work(); // Constant-time work
}`],
    ['Big O','Three nested loops, each running n times, are…','O(n³)','O(n²)','Multiply n × n × n.',undefined,undefined,
`for (int i = 0; i < n; i++) {
    for (int j = 0; j < n; j++) {
        for (int k = 0; k < n; k++) {
            work(); // Constant-time work
        }
    }
}`],
    ['Big O','Which grows more slowly for large n?','O(log n)','O(n)','A logarithm grows more slowly than n.'],
    ['Sorting','Is bubble sort the fastest asymptotic sorting algorithm?','No','Yes','Its worst case is O(n²); merge sort is O(n log n).'],
    ['Linked lists','The tail points back to the head in a…','circular list','stack','That is a circular linked list.'],
    ['Big O','A do-while loop that decrements n until it reaches zero runs in…','O(n)','O(n²)','It decrements n once per iteration.',undefined,undefined,
`do {
    n--;
} while (n > 0);`],
    ['Big O','An index doubled each iteration runs in…','O(log n)','O(n)','It doubles about log₂ n times.',undefined,undefined,
`for (int i = 1; i < n; i *= 2) {
    work(); // Constant-time work
}`],
    ['Stacks and queues','A deque supports removal from…','both ends','front only','A deque is a double ended queue.'],
    ['Recursion','Must recursion have a terminating base case?','Yes','No','The base case stops the recursion.'],
    ['Trees','Can a binary tree be stored in an array?','Yes','No','Array indices can represent children.'],
    ['Trees','The first inserted key in an empty BST becomes the…','root','leaf','The first node is the root.'],
    ['Trees','A parent-child hierarchy of nodes is a…','tree','hash table','Trees represent hierarchical relationships.'],
    ['Trees','With root A, left B, right C, inorder is…','B A C','A B C','Inorder visits left, root, right.'],
    ['Trees','Can a key larger than 10 be in the left subtree of BST root 10?','No','Yes','All left subtree keys must be smaller than 10.'],
    ['Huffman','A leaf reached by edges 0, 0, 0 has code…','000','001','Concatenate labels from root to leaf.'],
    ['Sets','A={1,2}, B={2,3}. Their intersection is…','{2}','{1,2,3}','Intersection keeps common values.'],
    ['Sets','A set contains…','distinct elements','duplicates as separate members','Repeated values do not create new elements.'],
    ['Huffman','Huffman coding is used for…','data compression','finding a minimum spanning tree','Shorter codes are assigned to frequent symbols.'],
    ['Graphs','A spanning tree with 8 vertices has…','7 edges','8 edges','A spanning tree has V-1 edges.'],
    ['Graphs','A weighted cycle has edges 4,2,5,6,3. MST weight?','14','15','Discard the largest edge 6; sum the other four.'],
    ['Graphs','Shortest paths from a source with nonnegative edge weights:','Dijkstra','Prim','Dijkstra solves shortest paths; Prim solves MST.'],
    ['Graphs','A connected undirected graph has a path between…','every pair of vertices','only adjacent vertices','Connectivity requires a path between every pair.'],
    ['AVL trees','At every AVL node subtree heights differ by at most…','1','2','AVL balance factor is -1, 0, or 1.'],
    ['AVL trees','Worst case AVL insertion time is…','O(log n)','O(n)','AVL height is logarithmic.'],
    ['AVL trees','An AVL tree must also satisfy BST ordering.','True','False','AVL trees are balanced BSTs.'],
    ['Skip lists','A skip list typically promotes levels…','randomly','alphabetically','Level promotion is probabilistic.'],
    ['B-trees','Can a B-tree node have multiple keys?','Yes','No','B-tree nodes can contain multiple ordered keys.'],
    ['B-trees','Maximum children of order 100 B-tree under the quiz convention:','100','99','Order m denotes maximum m children in this course.'],
    ['Big O','An n loop around a doubling loop is…','O(n log n)','O(n²)','Multiply n by log n.',undefined,undefined,
`for (int i = 0; i < n; i++) {
    for (int j = 1; j < n; j *= 2) {
        work(); // Constant-time work
    }
}`],
    ['Stacks and queues','push(U), push(F), pop() returns…','F','U','Stacks are last in, first out.'],
    ['Hash tables','Linear probing checks after index h…','(h+1)%size','h again','Check the next slot modulo table size.'],
    ['Heaps','Left child at zero-based heap index i is…','2*i+1','2*i+2','Left and right child indices are 2i+1 and 2i+2.'],
    ['Sorting','Merge sort worst case is…','O(n log n)','O(n²)','Each of log n levels merges n elements.']
  ];
  // Append new rows so saved question IDs still refer to the same questions.
  rows.push(
    ['Graph traversal','Which structure stores the frontier in BFS?','Queue','Stack','Process vertices in the order they were discovered.',[],'graph'],
    ['Graph traversal','Which traversal goes down a branch before backtracking?','DFS','BFS','DFS uses a stack or the call stack to go deep.',[],'graph'],
    ['Minimum spanning trees','Prim’s tree contains A and B. Edges to new vertices are B–C (4) and A–D (6). Which edge is added next?','B–C','A–D','Of the edges that leave the existing tree, take the one with lowest weight.',[],'graph'],
    ['Minimum spanning trees','Kruskal has connected A–B and B–C. What should it do with A–C?','Skip it','Add it','A and C are already connected. Adding the edge would create a cycle.',[],'graph'],
    ['Shortest paths','Dijkstra has tentative distances B = 5, C = 2, and D = 6. Which unfinished vertex is finalized next?','C','B','Finalize the unfinished vertex with the smallest distance from the start.',[],'graph'],
    ['Shortest paths','The best distance to A is 3. An edge A → B costs 2. B currently has distance 9. What is its new distance?','5','9','Relaxing the edge gives 3 + 2 = 5, which is better than 9.',[],'graph'],
    ...(window.cs315FinalReview?.labRows||[]),
    ['Hash tables','Size 7 with linear probing. Insert 6, 13, 20 in that order. Where does 20 land?','Slot 1','Slot 0','All three start at 6. For 20, slot 6 holds 6, slot 0 holds 13, and slot 1 is the first empty slot.',['Slot 2','Slot 6'],'hash'],
    ['Hash tables','Size 7 with linear probing. Slots 6, 0, and 1 hold 6, 13, and 20. After deleting 6, which slots are checked to find 20?','6, 0, 1','6 only','Slot 6 becomes DEL, so the search continues through slot 0 before finding 20 in slot 1.',['0, 1','6, 1'],'hash'],
    ['Hash tables','Size 7 with linear probing. Slot 6 is DEL, slot 0 holds 13, and slot 1 is never used. How do you insert 20 without allowing duplicates?','Check 6, 0, 1, then insert in 6','Check 6, then immediately insert there','Remember the first tombstone. Seeing a never-used slot proves the key is absent, so use the remembered tombstone.',['Check 6, 0, 1, then insert in 1','Insert at 0'],'hash'],
    ['Hash tables','Quadratic probing uses (h + i²) % 7 with home slot 6. Write the slots checked for i = 0, 1, 2.','6, 0, 3','6, 0, 4','Always start each calculation at home 6. The remainders of 6, 7, and 10 modulo 7 are 6, 0, and 3.',['6, 1, 4','6, 0, 1'],'hash'],
    ['Hash tables','Size 7 uses double hashing with H(k) = k % 7 and H2(k) = 5 − (k % 5). Which slot is probe i = 2 for key 13?','Slot 3','Slot 1','Home is 6 and step size is 2. Compute (6 + 2 × 2) % 7 = 3.',['Slot 2','Slot 4'],'hash'],
    ['Hash tables','Bucket 3 uses separate chaining and holds 10 → 17 → 24 → NULL. What remains after deleting 17?','10 → 24 → NULL','10 → DEL → 24 → NULL','Unlink the middle node by pointing 10 to 24. Tombstones are for open addressing.',['17 → 24 → NULL','24 → NULL'],'hash'],
    ['Hash tables','An open-addressed search probes DEL, then an occupied slot with a different key, then a never-used slot. Where does it stop?','At the never-used slot','At DEL','A never-used slot ends this unsuccessful search early. Tombstones and nonmatching keys keep it going.',['At the occupied slot','Only after probing every slot'],'hash']
  );
  const firstHashPaperRow=rows.length;
  rows.push(
    ["Hash tables","Size 7, key 25. What is the home slot?","4","3","7 fits into 25 three times. The remainder is 4.",["5","0"],"hash","int size = 7;\nint key = 25;\nint slot = key % size;","Write 25 as a multiple of 7 plus a remainder."],
    ["Hash tables","Size 7, key 14. What is the home slot?","0","2","14 is exactly divisible by 7, so the remainder is 0.",["6","7"],"hash","int slot = 14 % 7;","A whole-number division can leave no remainder."],
    ["Hash tables","Size 10, key 47. What is the home slot?","7","4","The largest multiple of 10 below 47 is 40. The difference is 7.",["0","9"],"hash","int slot = 47 % 10;","Use the remainder, not the quotient."],
    ["Hash tables","Size 10, linear probing. Insert 23 into an empty table. Which slot takes it?","Slot 3","Slot 2","23 % 10 is 3. Slot 3 is empty, so the first probe places 23.",["Slot 4","Slot 0"],"hash","int h = 23 % 10;\nint i = 0;\nint slot = (h + i) % 10;","Start with i = 0."],
    ["Hash tables","Size 10, linear probing. Slot 3 holds 23. Insert 43. Which slots do you try?","3, 4","4 only","43 starts at slot 3. It collides with 23, then goes in empty slot 4.",["3, 5","4, 3"],"hash",null,"43 and 23 have the same remainder."],
    ["Hash tables","Size 10, linear probing. Insert 23, 43, 13, 33 in that order. What is in slots 3 through 6?","23, 43, 13, 33","33, 13, 43, 23","All four keys start at slot 3. Each one takes the first vacant slot after the keys already inserted.",["23, 13, 43, 33","23, 33, 43, 13"],"hash","int keys[] = {23, 43, 13, 33};\nint size = 10;\n// For each key, try (key % size + i) % size.","Make a table and write one key at a time."],
    ["Hash tables","Size 7, quadratic probing. Home is 2. Which slots do probes i = 0, 1, 2 check?","2, 3, 6","2, 3, 0","Use offsets 0, 1, and 4 from the same home slot. Their sums with 2 are 2, 3, and 6.",["2, 3, 4","2, 4, 6"],"hash","int h = 2;\nint slot = (h + i * i) % 7;","Recalculate from the home slot every time."],
    ["Hash tables","Size 7, quadratic probing. Insert 6, 13, 20 into an empty table. Where does 20 land?","Slot 3","Slot 1","20 checks slot 6, then slot 0. Both are occupied. At i = 2, (6 + 4) % 7 is the empty slot 3.",["Slot 0","Slot 4"],"hash","int h = 20 % 7;\nint slot = (h + i * i) % 7;","For i = 2, add 4 to home 6."],
    ["Hash tables","Size 11, double hashing. What are h1 and h2 for key 29?","h1 = 7, h2 = 6","h1 = 7, h2 = 1","29 % 11 is 7. The remainder of 29 divided by 7 is 1, so h2 is 7 minus 1.",["h1 = 3, h2 = 6","h1 = 6, h2 = 7"],"hash","int key = 29;\nint h1 = key % 11;\nint h2 = 7 - (key % 7);","Compute the two remainders separately."],
    ["Hash tables","Size 11, double hashing. Slot 7 holds 18 and slot 2 holds 24. Insert 29. What is its first empty slot?","Slot 8","Slot 2","h1 is 7 and h2 is 6. Probe 0 checks 7, probe 1 checks 2, and probe 2 checks 8.",["Slot 7","Slot 9"],"hash","int h1 = 29 % 11;\nint h2 = 7 - (29 % 7);\nint slot = (h1 + i * h2) % 11;","The step size stays 6 for every probe of 29."],
    ["Hash tables","Size 10, linear probing. Slots 3 and 4 hold 23 and 43. Search for 43. What happens?","FOUND at slot 4","NOT FOUND at slot 3","Slot 3 holds a different key, so the search continues to slot 4 and finds 43.",["FOUND at slot 3","NOT FOUND at slot 4"],"hash",null,"Start at 43 % 10 and compare each key."],
    ["Hash tables","Size 10, linear probing. Slots 3 and 4 hold 23 and 43. Slot 5 has never been used. Search for 13. Where does it stop?","NOT FOUND at slot 5","NOT FOUND at slot 3","Neither occupied slot matches. A never-used slot at 5 ends the search.",["FOUND at slot 4","NOT FOUND after checking all 10 slots"],"hash","if (state[slot] == EMPTY) {\n    return NOT_FOUND;\n}","A different key does not end the search."],
    ["Hash tables","Size 10, linear probing. Slot 3 holds 23 and slot 4 holds 43. Why does setting slot 3 to EMPTY after deleting 23 break search for 43?","Search stops at slot 3","Search skips slot 4 when it sees 43","43 hashes to 3. An EMPTY marker there stops the probe before it reaches the actual key.",["43 now hashes to slot 4","43 is erased when 23 is erased"],"hash",null,"Start the search for 43 at its original home slot."],
    ["Hash tables","After deleting 23, slot 3 is marked DELETED. Slot 4 still holds 43. What should search for 43 do at slot 3?","Keep probing","Stop and report NOT FOUND","A DELETED slot is a tombstone. It preserves the search path, so the next probe can find 43.",["Treat 23 as present","Restart from slot 0"],"hash","if (state[slot] == DELETED) {\n    continue;\n}","DELETED is different from a never-used slot."],
    ["Hash tables","A table has 10 slots. Four hold live keys, two are marked DELETED, and the rest are empty. What is the load factor for live keys?","0.4","0.6","Divide the 4 live keys by the 10 total slots. The tombstones may lengthen probes but do not count as live keys.",["0.2","2.5"],"hash","double load = (double) live_keys / size;","Count live keys, then divide by total capacity."]
  );
  rows.push(
    ["Hash tables","Size 10, h(key) = (key * 2) % 10. Where does key 11 start?","Slot 2","Slot 1","Multiply first. 11 times 2 is 22, and 22 % 10 is 2.",["Slot 3","Slot 0"],"hash","int h = (11 * 2) % 10;","Find the remainder after multiplying."],
    ["Hash tables","Size 10, h(key) = (key * 3) % 10. Which pair starts in the same slot?","1 and 11","1 and 2","The products are 3 and 33. Both leave remainder 3 when divided by 10.",["2 and 3","3 and 11"],"hash","int h1 = (1 * 3) % 10;\nint h11 = (11 * 3) % 10;","A collision means two home slots are equal."],
    ["Hash tables","Size 10, h(key) = (key * 2) % 10. Insert 1, 11, 21 with linear probing. Where does 21 land?","Slot 4","Slot 2","All three start at 2. The first two fill slots 2 and 3. The next empty box is slot 4.",["Slot 3","Slot 6"],"hash","int h = (21 * 2) % 10;\nint slot = (h + i) % 10;","Write the earlier keys in the table first."],
    ["Hash tables","Size 10, h(key) = (key * 3) % 10. Insert 1, 11, 21, 31 with quadratic probing. Where does 31 land?","Slot 2","Slot 7","The first three occupy 3, 4, and 7. At i = 3, (3 + 9) % 10 is 2.",["Slot 8","Slot 0"],"hash","int h = (31 * 3) % 10;\nint slot = (h + i * i) % 10;","Add i squared to home 3 every time."],
    ["Hash tables","Size 10, h1(key) = (key * 2) % 10 and h2(key) = (key * 3) % 10. What are 11's home and step?","Home 2, step 3","Home 3, step 2","22 % 10 gives home 2. Separately, 33 % 10 gives step 3. Key 1 has the same home and step.",["Home 2, step 7","Home 1, step 3"],"hash","int key = 11;\nint h1 = (key * 2) % 10;\nint h2 = (key * 3) % 10;","Compute the products and remainders separately."],
    ["Hash tables","Use h1 = (key * 2) % 10 and h2 = (key * 3) % 10. Double-hash 1, 11, 21, 31 into an empty size-10 table. Where does 31 land?","Slot 1","Slot 8","All four have home 2 and step 3. The first three take 2, 5, and 8. The fourth wraps to (2 + 9) % 10 = 1.",["Slot 4","Slot 9"],"hash","int slot = (h1 + i * h2) % 10;","Trace 2, then add the step for each new probe."],
    ["Hash tables","Size 10, double hashing. For key 20, h2 = (20 * 3) % 10 = 0. What happens if its home is taken?","Every probe returns to its home","It moves one box at a time","Increasing i does not change i * 0. Without a probe limit or another step, the search cannot move past home.",["It visits every slot","It jumps six slots"],"hash",null,"Multiply any probe number by zero."],
    ["Hash tables","Size 10, double hashing. Home is 4 and step is 6. How many distinct slots can this key reach before repeating?","5","10","The path is 4, 0, 6, 2, 8, then 4 again. An odd slot may be empty but is unreachable with this step.",["6","2"],"hash","int slot = (4 + i * 6) % 10;","Write probes until the home slot comes back."],
    ["Hash tables","Double hashing uses size 10, h1 = (key * 2) % 10 and h2 = (key * 3) % 10. Slots 2 and 8 hold 1 and 21. Slot 5 is DELETED. Where does a search for 21 stop?","FOUND at slot 8","NOT FOUND at slot 5","The path is 2, 5, 8. A different key or a DELETED marker tells search to continue. The key matches at 8.",["FOUND at slot 2","NOT FOUND at slot 1"],"hash",null,"Start at home 2 and keep stepping by 3."],
    ["Hash tables","Size 10, home 2 and step 3. A search checks slot 2 (occupied), slot 5 (DELETED), then slot 8 (never used). Where does it stop?","NOT FOUND at slot 8","NOT FOUND at slot 5","A DELETED mark preserves the probe path. A never-used slot is where this unsuccessful search stops.",["FOUND at slot 2","NOT FOUND after all ten probes"],"hash",null,"Separate an empty box from a tombstone."],
    ["Hash tables","Keys are fixed at {1, 4, 6}. Which function is perfect for this set in a size-10 table?","key % 10","(key * 2) % 10","The first function produces 1, 4, and 6, all distinct. Multiplying by 2 produces a collision between 1 and 6.",["(key * 5) % 10","(key % 3)"],"hash",null,"Compute the slot of every key for each function."],
    ["Hash tables","A key can be reached only after four collisions during insertion. How many probes did the insertion use?","5","4","Each collision costs one probe, and checking the final empty slot costs one more.",["6","1"],"hash",null,"Count the check that actually places the key."],
    ["Hash tables","For n keys in a hash table, which statement about lookup cost is correct?","Expected O(1) with good hashing and controlled load; worst case O(n)","Always O(1), even with many collisions","A good distribution keeps probe sequences or chains short on average. Many colliding keys can make a lookup check a number of entries proportional to n.",["Always O(log n)","Expected O(n²)"],"hash",null,"Think about what happens if many keys collide."]
  );
  const hashPaperIds=Array.from({length:rows.length-firstHashPaperRow},(_,i)=>firstHashPaperRow+i);
  const firstTreeRow=rows.length;
  rows.push(
    ["Trees","Read this tree in inorder. Which sequence is right?","10, 20, 30, 40, 50, 60","40, 20, 10, 30, 60, 50","Visit left, node, right at each subtree. The left side gives 10, 20, 30, then visit 40, then 50, 60.",["10, 30, 20, 50, 60, 40","60, 50, 40, 30, 20, 10"],"tree",null,"Say left, node, right each time you enter a subtree.",[40,20,60,10,30,50,null]],
    ["Trees","Read this tree in preorder. Which sequence is right?","40, 20, 10, 30, 60, 50","10, 20, 30, 40, 50, 60","Visit the root first. Finish the left subtree in preorder before starting the right subtree.",["10, 30, 20, 50, 60, 40","40, 60, 50, 20, 30, 10"],"tree",null,"Write a node down as soon as you reach it.",[40,20,60,10,30,50,null]],
    ["Trees","Read this tree in postorder. What are the last two visits?","60, 40","50, 60","Finish the left subtree, then the right subtree (50, 60), and visit root 40 last.",["40, 60","20, 40"],"tree",null,"The root of each subtree is visited last.",[40,20,60,10,30,50,null]],
    ["BST","Is this a valid BST with distinct keys?","Yes","No, 30 is larger than 20","All keys in the left subtree are below 40 and all keys on the right are above it. The same rule holds at the lower nodes.",["No, 50 is smaller than 60","No, 60 needs two children"],"bst",null,"Check the allowed range for each node, including the root's rule.",[40,20,60,10,30,50,null]],
    ["BST","This tree is not a valid BST. Which key breaks an ancestor's rule?","45","20","45 is allowed on 20's right, but it is still left of 40. Every key in that entire subtree must be below 40.",["50","70"],"bst",null,"Check the whole left subtree of 40.",[40,20,60,10,45,50,70]],
    ["BST","Insert 30 into this BST. Which link do you fill?","20's right link","40's right link","30 is less than 40, so go left. It is greater than 20, so fill the empty link on 20's right.",["20's left link","60's left link"],"bst",null,"Compare at each node. Stop when you find a missing child.",[40,20,60,10,null,50,70]],
    ["BST","Delete leaf 10 from this BST. Which link changes?","20's left link becomes NULL","40's left link becomes NULL","A leaf has no children to promote. Clear the parent link that pointed directly to 10.",["20's right link becomes NULL","Set 40 as 10's parent"],"bst",null,"Find the direct parent of 10.",[40,20,60,10,30,50,70]],
    ["BST","Delete 20 from this BST. What replaces it?","10","30","20 has one child, 10. Point 40's left link directly to 10 so that child stays in the tree.",["40","NULL"],"bst",null,"Count the children of the node being removed.",[40,20,60,10,null,50,70]],
    ["BST","Delete root 40. Use the inorder successor. Which key becomes the new root?","50","30","The successor is the smallest key in the right subtree. Start at 60, then go left to 50. Move 50 to the root and remove its old copy.",["60","70"],"bst",null,"Go right once, then left as far as possible.",[40,20,60,10,30,50,70]]
  );
  const treePaperIds=Array.from({length:rows.length-firstTreeRow},(_,i)=>firstTreeRow+i);
  const firstBigOCodeRow=rows.length;
  rows.push(
    ["Big O","How many times does work() run?","0","1","The loop starts at 6. Its first test is 6 < 6, which is false, so the body never runs.",["5","6"],"bigo","for (int i = 6; i < 6; i++) {\n    work();\n}","Write the first value of i and test the condition before tracing the body."],
    ["Big O","For n >= 0, what is the tight running time of this whole snippet?","Θ(1)","Θ(n)","i is initialized to n. The first test i < n fails for every n. The setup and test take constant time.",["Θ(log n)","Θ(n²)"],"bigo","for (size_t i = n; i < n; i++) {\n    work();\n}\nfinish();","work() and finish() each take constant time. Which call actually runs?"],
    ["Big O","How many times does work() run here?","1","0","A do-while loop executes its body before it tests the condition. It runs once, then 0 > 0 fails.",["2","The loop never stops"],"bigo","int k = 0;\ndo {\n    work();\n} while (k > 0);","Check whether the condition is tested before or after the body."],
    ["Big O","The array has n elements, and n is at least 1. What is the tight running time of reading its last element?","Θ(1)","Θ(n)","The index n - 1 gives one array location directly. The code does not scan the earlier elements.",["Θ(log n)","Θ(n²)"],"bigo","int last = a[n - 1];","Count how many elements are read."],
    ["Big O","For an array with n elements, what is the tight running time?","Θ(n)","Θ(1)","Each indexing operation is constant time, but the loop reads one element per iteration and runs n times.",["Θ(log n)","Θ(n²)"],"bigo","size_t positives = 0;\nfor (size_t i = 0; i < n; i++) {\n    if (a[i] > 0) positives++;\n}","Separate the cost of a single read from the number of reads."],
    ["Big O","Which values of i reach work(i)?","1, 2, 4, 8, 16","1, 2, 4, 8","The body runs while i < 20. After i = 16, doubling gives 32, which fails the test.",["1, 2, 4, 8, 16, 32","2, 4, 8, 16"],"bigo","for (int i = 1; i < 20; i *= 2) {\n    work(i);\n}","Start at 1 and double until the first value that fails the condition."],
    ["Big O","For n >= 2, what is the tight running time if work() is constant time?","Θ(log n)","Θ(n)","After i takes the values 1, 2, 4, 8, and so on, it passes n / 2 after a logarithmic number of steps.",["Θ(1)","Θ(n log n)"],"bigo","for (size_t i = 1; i <= n / 2; i *= 2) {\n    work();\n}","How many doublings does it take to pass n / 2?"],
    ["Big O","Starting at k = 20, which values are passed to work(k)?","20, 10, 5, 2","20, 10, 5, 2, 1","Integer division drops the fractional part. After 2 becomes 1, k > 1 fails before work runs again.",["20, 10, 5, 3","10, 5, 2"],"bigo","int k = 20;\nwhile (k > 1) {\n    work(k);\n    k /= 2;\n}","Write the value before dividing. In C, 5 / 2 is 2 for integers."],
    ["Big O","For n > 0, what is the tight running time if work() is constant time?","Θ(n)","Θ(log n)","The update subtracts the fixed value 2. About n / 2 iterations are still proportional to n.",["Θ(1)","Θ(n²)"],"bigo","for (int k = n; k > 0; k -= 2) {\n    work();\n}","Subtracting 2 is different from dividing by 2."],
    ["Big O","What is the tight running time if work() is constant time?","Θ(n)","Θ(n²)","The outer loop runs n times. The inner loop runs exactly 4 times each pass, so the total is 4n.",["Θ(log n)","Θ(1)"],"bigo","for (size_t i = 0; i < n; i++) {\n    for (int j = 0; j < 4; j++) {\n        work();\n    }\n}","Only one loop limit grows with n."],
    ["Big O","For n = 5, how many times is work() called?","10","25","The inner loop runs 0, 1, 2, 3, and 4 times as i goes from 0 through 4. Their sum is 10.",["15","5"],"bigo","for (size_t i = 0; i < n; i++) {\n    for (size_t j = 0; j < i; j++) {\n        work();\n    }\n}","Write a separate inner-loop count for each value of i."],
    ["Big O","For n >= 2, what is the tight running time if work() is constant time?","Θ(n log n)","Θ(n²)","The outer loop runs n times. Each pass starts the inner loop at n and halves it until 1, so multiply n by log n.",["Θ(n)","Θ(log n)"],"bigo","for (size_t i = 0; i < n; i++) {\n    for (size_t k = n; k > 1; k /= 2) {\n        work();\n    }\n}","Check where k is initialized. Does it start at n on each pass?"],
    ["Big O","The flag can be true or false. What is the tight worst-case time when work() is constant time?","Θ(n)","Θ(1)","Only one branch runs. The true branch scans n items, while the false branch performs one call. The larger reachable cost is linear.",["Θ(n²)","Θ(log n)"],"bigo","if (scan) {\n    for (size_t i = 0; i < n; i++) {\n        work();\n    }\n} else {\n    work();\n}","Compare the two possible paths. Do not add them."],
    ["Big O","Assume n > 0. What is the tight running time for this input condition?","Θ(1)","Θ(n²)","Because n is positive, the if branch runs. The nested loops are in the unreachable else branch for these inputs.",["Θ(n)","Θ(log n)"],"bigo","if (n > 0) {\n    work();\n} else {\n    for (size_t i = 0; i < n; i++) {\n        for (size_t j = 0; j < n; j++) {\n            work();\n        }\n    }\n}","Use the question's assumption before counting either branch."]
  );
  const bigoCodeIds=Array.from({length:rows.length-firstBigOCodeRow},(_,i)=>firstBigOCodeRow+i);
  const firstStackQueueRow=rows.length;
  rows.push(
    ["Stacks and queues","Put 7, 4, and 9 into an empty stack and an empty queue in that order. What comes out first from each?","Stack: 9. Queue: 7.","Stack: 7. Queue: 9.","The stack removes the newest item (LIFO). The queue removes the oldest item (FIFO).",["Stack: 4. Queue: 4.","Stack: 9. Queue: 9."],"stack",null,"Mark which item entered first and which entered last."],
    ["Stacks and queues","The stack starts empty. What prints?","8 6 3","5 8 3","The first pop removes 8. After pushing 3 and 6, the next pops remove 6 and then 3.",["8 3 6","8 6 5"],"stack","push(&s, 5);\npush(&s, 8);\nprintf(\"%d \", pop(&s));\npush(&s, 3);\npush(&s, 6);\nprintf(\"%d \", pop(&s));\nprintf(\"%d\", pop(&s));","Write the top beside each operation. Cross out a popped value."],
    ["Stacks and queues","The stack starts empty. peek() reads the top without removing it. What prints?","12 12 4","12 4 4","peek() reads 12 and leaves it in place. The first pop removes 12, and the next removes 4.",["4 12 4","12 4 12"],"stack","push(&s, 4);\npush(&s, 12);\nprintf(\"%d \", peek(&s));\nprintf(\"%d \", pop(&s));\nprintf(\"%d\", pop(&s));","A peek and a pop can return the same value in succession."],
    ["Stacks and queues","Treat top as the array index of the last stack item. What prints?","9 12 4","9 4 12","The first print reads index 1 (9), then moves top to 0. Pushing 12 writes index 1 again. The last two prints read 12, then 4.",["4 12 9","9 12 12"],"stack","int data[3];\nint top = -1;\ndata[++top] = 4;\ndata[++top] = 9;\nprintf(\"%d \", data[top--]);\ndata[++top] = 12;\nprintf(\"%d \", data[top--]);\nprintf(\"%d\", data[top--]);","++top moves before indexing. top-- uses the old index first."],
    ["Stacks and queues","The stack starts empty. After these calls, what remains from bottom to top?","3, 6","6, 3","The first pop removes 5. The next pushes add 6 and then 7. The final pop removes 7, leaving 3 and 6.",["3, 5","3, 6, 7"],"stack","push(&s, 3);\npush(&s, 5);\npop(&s);\npush(&s, 6);\npush(&s, 7);\npop(&s);","Even when the return value is ignored, pop still removes an item."],
    ["Stacks and queues","With top = -1 and a size-4 array stack, which test prevents a pop from reading outside the array?","if (top < 0)","if (top == 3)","A negative top means there is no item to pop. Checking it before indexing avoids reading data[-1].",["if (top > 0)","if (top == 0)"],"stack","if (/* check here */) {\n    return EMPTY;\n}\nreturn data[top--];","The empty marker and the last usable index are different."],
    ["Stacks and queues","The queue starts empty. What prints?","6 2 8","2 6 8","6 leaves first. Adding 8 at the back leaves 2 ahead of 8, so the next two returns are 2 and 8.",["6 8 2","8 2 6"],"queue","enqueue(&q, 6);\nenqueue(&q, 2);\nprintf(\"%d \", dequeue(&q));\nenqueue(&q, 8);\nprintf(\"%d \", dequeue(&q));\nprintf(\"%d\", dequeue(&q));","Write the queue from front to back after each line."],
    ["Stacks and queues","The queue starts empty. frontValue() reads without removing. What prints?","31 31 46","31 46 46","The first call reads 31 without removing it. That lets the first dequeue also return 31, followed by 46.",["46 31 46","46 46 31"],"queue","enqueue(&q, 31);\nenqueue(&q, 46);\nprintf(\"%d \", frontValue(&q));\nprintf(\"%d \", dequeue(&q));\nprintf(\"%d\", dequeue(&q));","Only dequeue changes the front."],
    ["Stacks and queues","A circular queue has capacity 5. Slots 3 and 4 hold 70 and 80, with front = 3 and back = 4. Enqueue 20. Where does it go, and what is still at the front?","Slot 0; front value 70","Slot 0; front value 20","Moving back from 4 gives (4 + 1) % 5 = 0. Insertion does not change the front index or its value.",["Slot 3; front value 80","Slot 4; front value 70"],"queue","back = (back + 1) % 5;\nq[back] = 20;\ncount++;","Wrap the back index, then leave front where it is."],
    ["Stacks and queues","A size-4 circular queue starts with front = 3 and two items, 42 at index 3 and 17 at index 0. What prints?","42 17","17 42","Read index 3 first. Moving front with modulo 4 wraps it to index 0, where 17 is read.",["42 42","17 17"],"queue","for (int i = 0; i < 2; i++) {\n    printf(\"%d \", q[front]);\n    front = (front + 1) % 4;\n    count--;\n}","Track the front index as well as the values."],
    ["Stacks and queues","A circular queue of capacity 4 has count = 4. What should enqueue do before changing back?","Report full","Wrap back and overwrite the front item","All four slots are occupied. Even if the index can wrap, there is no room for another item.",["Report empty","Increase count to 5 first"],"queue","if (count == capacity) {\n    return FULL;\n}\nback = (back + 1) % capacity;","An index that can wrap does not mean there is a free slot."],
    ["Stacks and queues","Both structures start empty. What prints?","30 20 40","10 20 40","The stack returns 30 and then 20. They join the queue in that order, ahead of 40. FIFO preserves that order.",["40 20 30","20 30 40"],"stack","push(&s, 10);\npush(&s, 20);\npush(&s, 30);\nenqueue(&q, pop(&s));\nenqueue(&q, pop(&s));\nenqueue(&q, 40);\nprintf(\"%d \", dequeue(&q));\nprintf(\"%d \", dequeue(&q));\nprintf(\"%d\", dequeue(&q));","Write a separate state for the stack and the queue."],
    ["Stacks and queues","The queue starts with 2 at the front and 9 at the back. The stack starts empty. What prints?","9 2","2 9","The queue hands the stack 2 and then 9. The stack returns those two values in reverse order.",["9 9","2 2"],"queue","push(&s, dequeue(&q));\npush(&s, dequeue(&q));\nprintf(\"%d \", pop(&s));\nprintf(\"%d\", pop(&s));","Trace each transfer first, then start the output."]
  );
  const stackQueueIds=Array.from({length:rows.length-firstStackQueueRow},(_,i)=>firstStackQueueRow+i);
  const firstAvlRow=rows.length;
  rows.push(
    ["AVL trees","What is the worst-case search time in a valid AVL tree with n keys?","O(log n)","O(n)","AVL balancing keeps the height logarithmic. Searching follows one root-to-leaf path.",["O(1)","O(n log n)"],"avl",null,"Count the number of levels a search can visit.",null],
    ["AVL trees","Use balance factor = left height minus right height. The heights are 2 and 3. What does that mean?","Balance is -1, so this node is balanced","Balance is 1, so this node is balanced","2 minus 3 is -1. A balance factor of -1, 0, or 1 is allowed.",["Balance is -1, so rotate now","Balance is -2, so rotate now"],"avl",null,"Subtract right height from left height, then check its magnitude.",null],
    ["AVL trees","After insertion, you walk from the new leaf toward the root. Which ancestor do you repair first?","The first one with a subtree height difference greater than 1","The root, even if balanced","Start with the lowest unbalanced ancestor. Check nodes on the insertion path as you update their heights.",["The first one with balance factor 0","The new leaf, even if balanced"],"avl",null,"Start at the changed node and move upward.",null],
    ["AVL trees","A key was just inserted. The root 50 is now unbalanced. Which rotation fixes this tree?","Right at 50","Left at 50","From 50 the heavy path goes left to 30 and then left to 20. This is Left-Left, so rotate right at 50.",["Left at 30, then right at 50","Right at 30, then left at 50"],"avl",null,"Follow the heavy side twice from the unbalanced root.",[50,30,null,20]],
    ["AVL trees","A key was just inserted. The root 20 is now unbalanced. Which rotation fixes this tree?","Left at 20","Right at 20","From 20 the heavy path goes right to 40, then right to 60. This is Right-Right, so rotate left at 20.",["Right at 40, then left at 20","Left at 40, then right at 20"],"avl",null,"Check whether the heavy path is straight or turns.",[20,null,40,null,null,null,60]],
    ["AVL trees","A key was just inserted. Fix the imbalance at root 50. Which rotations come in order?","Left at 20, then right at 50","Right at 50 only","The path goes left to 20, then right to 35. Rotate the child left to straighten it, then rotate 50 right.",["Right at 20, then left at 50","Left at 50 only"],"avl",null,"The path turns inward. Fix the child first.",[50,20,null,null,35]],
    ["AVL trees","A key was just inserted. Fix the imbalance at root 15. Which rotations come in order?","Right at 45, then left at 15","Left at 15 only","The path goes right to 45, then left to 25. Right-rotate the child, then left-rotate 15.",["Left at 45, then right at 15","Right at 15 only"],"avl",null,"This is the mirror of Left-Right.",[15,null,45,null,null,25]],
    ["AVL trees","After deletion, an unbalanced node has balance +2 and its left child has balance 0. Which fix applies here?","One right rotation at the unbalanced node","Left at its left child, then right at the node","A balanced left child has no inward lean to straighten. A single right rotation repairs this left-heavy deletion case.",["One left rotation at the unbalanced node","No rotation because the child is balanced"],"avl",null,"Use the unbalanced parent's heavy side. A child balance of 0 is possible after deletion.",null],
    ["AVL trees","In a valid AVL tree, you are searching for 26. The current node is 30. What happens next?","Follow the left child without rotating","Follow the right child and rotate left","Searching uses ordinary BST comparisons. 26 is smaller than 30, so follow the left child. A lookup does not change the tree.",["Rotate right before checking children","Check both subtrees"],"avl",null,"AVL adds balance rules but keeps BST search order.",null]
  );
  const avlIds=Array.from({length:rows.length-firstAvlRow},(_,i)=>firstAvlRow+i);
  const firstGraphRow=rows.length;
  rows.push(
    ['Graphs','A directed graph has only P → Q and R → Q. Which move can you make in one step?','R to Q','Q to R','Both arrows point into Q. You can follow R to Q, but Q has no outgoing edge.',['Q to P','P to R'],'graph',null,'Follow the arrow from its tail to its head.'],
    ['Graphs','A digraph has only G → H, H → J, and J → K. Can J reach G?','No','Yes, in two steps','From J you can move to K. K has no outgoing edge, so there is no path back to G.',['Yes, in one step','Yes, if you pass through K'],'graph',null,'Start at J and list only arrows leaving your current vertex.'],
    ['Graph traversal','You want the route with the fewest edges from a start vertex in an unweighted graph. Which search should you use?','BFS','Recursive DFS','BFS visits one distance layer at a time. When it first discovers a vertex, it has used the fewest edges.',['Prim','Kruskal'],'graph',null,'Which search checks every one-edge route before two-edge routes?'],
    ['Shortest paths','Dijkstra starts at A. The edges are A to B (6), A to C (2), and C to B (1). After finalizing C, what distance should you write for B?','3','6','Going through C costs 2 + 1 = 3. Replace the old tentative distance of 6.',['1','8'],'graph',null,'Add the distance already traveled to C to the cost of the next edge.'],
    ['Minimum spanning trees','A connected undirected graph has 9 vertices and 14 edges. How many edges are in any spanning tree of this graph?','8','9','A tree on 9 vertices has 9 minus 1 edges. The other edges are outside the tree.',['13','14'],'graph',null,'Count one edge for each vertex added after the first.'],
    ['Minimum spanning trees','Prim has already added A and B. The unused edges are A to C (7), B to D (4), and C to D (1). Which edge does Prim add next?','B to D (4)','C to D (1)','Prim chooses the cheapest edge that connects the current tree to a new vertex. The edge from C to D has both endpoints outside the tree.',['A to C (7)','Add C to D and B to D together'],'graph',null,'One endpoint must already be in the tree.'],
    ['Minimum spanning trees','Kruskal has added P to Q and Q to R. The next cheapest edge is P to R. What should it do?','Skip P to R','Add P to R','P can already reach R through Q. Adding the edge would create a cycle.',['Replace Q to R with P to R','Start a second tree at R'],'graph',null,'Trace a path between the endpoints using the edges already chosen.'],
    ['Shortest paths','The same weighted graph shows roads between towns. You only care about the cheapest route from one town to another. Which method fits when all weights are nonnegative?','Dijkstra','Prim','Dijkstra minimizes route cost from a source. Prim and Kruskal minimize the total cost of connecting every vertex.',['Kruskal','DFS in alphabetical order'],'graph',null,'Compare the cost of a single trip with the cost of building a whole road network.'],
    ['A*','Standard A* uses h = 0 and stops when the goal is removed from its queue. The directed edges are S to G (3), S to B (7), and B to G (-6). What happens?','It returns 3 even though the shortest cost is 1','It returns the shortest cost of 1','The queue takes G at cost 3 before B at cost 7. Going through B would cost 7 - 6 = 1. Negative edges can break the usual shortest-path guarantee.',['It returns 7','It reports no path to G'],'astar',null,'Write both queued costs after expanding S. Which entry comes out first?']
  );
  const graphIds=Array.from({length:rows.length-firstGraphRow},(_,i)=>firstGraphRow+i);
  const firstShortFactRow=rows.length;
  rows.push(
    ['B-trees','In this course, order means the most children a B-tree node can have. For order 6, how many keys fit in one node?','5','6','Six child ranges need five separator keys. The same key limit applies to a leaf.',['3','7'],'btree',null,'Think of the keys as dividers between children.'],
    ['B-trees','A B-tree root holds [18, 41]. Its middle leaf holds [24, 35] and has room for one more key. Where does 30 land?','Middle leaf: [24, 30, 35]','Root: [18, 30, 41]','30 is between 18 and 41, so descend to the middle leaf. Insert between 24 and 35. The leaf has room, so no split is needed.',['Left leaf','Right leaf'],'btree',null,'Choose a child using the root keys, then sort within that leaf.'],
    ['B-trees','A B-tree leaf can hold three keys. It temporarily contains [12, 18, 24, 31]. The split rule in this question promotes the lower of the two middle keys. Which key goes up?','18','24','The middle keys are 18 and 24. Promote 18 as instructed, leaving [12] on the left and [24, 31] on the right.',['12','31'],'btree',null,'Use the split convention stated in the prompt.'],
    ['B-trees','What can you say with confidence about the B in B-tree?','There is no confirmed expansion','It officially stands for binary','Bayer and McCreight did not specify an expansion. Balanced is a memory aid for the structure. B-trees can have more than two children.',['It officially stands for Boeing','It officially stands for balanced'],'btree',null,'The properties of the tree and the history of its name are separate facts.'],
    ['Skip lists','A skip list promotes a node one level for each heads on a fair coin. What is the chance that a new node reaches at least two levels above the base?','1/4','1/2','Two independent heads in a row have probability 1/2 × 1/2 = 1/4. The node can still be promoted further.',['1/8','3/4'],'skip',null,'Multiply the chances of both promotions.'],
    ['Skip lists','With independent fair-coin promotions, which pair gives the expected and worst-case search costs for n keys?','Expected O(log n), worst-case O(n)','Expected O(n), worst-case O(log n)','Upper links usually skip over many keys. If the useful promotions are sparse, a search can still scan the entire bottom level.',['Expected O(1), worst-case O(log n)','Expected and worst-case O(log n)'],'skip',null,'Imagine an unlucky run where every new node stays at the base.'],
    ['Heaps','Which pair of rules describes a binary min-heap?','Complete shape and every parent is at most each child','Complete shape and the left child is always smaller than the right','Fill levels left to right and compare each parent with its own children. The two siblings can appear in either order.',['BST order and equal subtree heights','Every level is sorted from left to right'],'heap',null,'Check the shape and the parent-child comparisons separately.'],
    ['Heaps','When sifting down, the current value is 16. Its children are 7 on the left and 4 on the right. What should you do first in a min-heap?','Swap 16 with 4','Swap 16 with 7','Use the smaller child, 4. Moving 7 up would leave the new parent larger than its right child.',['Swap 7 and 4','Keep 16 in place'],'heap',null,'After the swap, the new parent must be at most both children.'],
    ['P vs. NP','Someone gives you a polynomial-time algorithm for a yes-or-no problem. Which conclusion follows?','The problem is in both P and NP','The problem is in P only','Every decision problem in P is also in NP. A verifier can run the polynomial-time decision algorithm.',['The problem is NP-complete','The problem is outside NP'],'pvsnp',null,'A fast solver can also verify the answer without using a certificate.'],
    ['P vs. NP','Is the SAT formula (x OR y) AND (NOT x OR y) satisfiable?','Yes. Set y to true.','No. x would have to be both true and false.','When y is true, it makes both clauses true. Either value of x then works.',['Yes. Set y to false and x to true.','Yes. Set both x and y to false.'],'pvsnp',null,'Try a value for y that makes both parentheses true.']
  );
  const shortFactIds=Array.from({length:rows.length-firstShortFactRow},(_,i)=>firstShortFactRow+i);
  const firstRemainingRow=rows.length;
  rows.push(
    ['Recursion','What prints when trace(2) runs?','2 1 0 1 2','2 1 0','The first print runs on the way down. The call at 0 prints 0 and returns. The waiting calls then print 1 and 2.',['0 1 2','2 1 1 2'],'recur','void trace(int n) {\n    printf("%d ", n);\n    if (n == 0) return;\n    trace(n - 1);\n    printf("%d ", n);\n}','Draw an arrow down for each call and an arrow up for each return.'],
    ['Recursion','What does steps(9) return in C?','3','4','Integer division gives 9, 4, 2, 1. The call with 1 returns 0. Each of the three waiting calls adds 1.',['2','8'],'recur','int steps(int n) {\n    if (n <= 1) return 0;\n    return 1 + steps(n / 2);\n}','List the arguments first. C integer division drops the fraction here.'],
    ['Huffman','The remaining Huffman nodes have weights 6, 8, and 12. After the next merge, what weights remain?','12 and 14','8 and 18','Merge the two smallest available nodes, 6 and 8. Put their parent of weight 14 back with the untouched 12.',['6 and 20','26 only'],'huffman',null,'Circle the smallest two weights, even if one is already a subtree.'],
    ['Huffman','Use left = 0 and right = 1. A leaf is reached by going right, left, right from the root. What is its code?','101','010','Write one bit per edge, in the same order you walk from root to leaf.',['110','011'],'huffman',null,'Start at the root. Read the edges in order.'],
    ['Sets','A = {2, 5, 8} and B = {5, 7, 8, 9}. What is A minus B?','{2}','{7, 9}','Start with A. Remove 5 and 8 because they are also in B.',['{5, 8}','{2, 7, 9}'],'sets',null,'The order of the sets tells you where to start.'],
    ['Sets','A and B each contain 6 items. Exactly 2 items are in both. How many distinct items are in their union?','10','12','The two shared items were counted twice in 6 + 6. Subtract 2 to count each once.',['8','4'],'sets',null,'Count the overlap only once.'],
    ['B+ trees','A B+ leaf splits into [5, 9] and [12, 16]. Use the first key of the right leaf as the separator. Where is 12 afterward?','In the parent as a separator and in the right leaf as a data key','Only in the parent','The parent gets a copy of 12 to guide searches. The right leaf keeps the actual entry.',['Only in the left leaf','Only in the right leaf'],'bplus',null,'Distinguish the key that guides a search from the leaf entry it points toward.'],
    ['B+ trees','Linked B+ leaves hold [4, 7], [11, 15], and [19, 23]. Which keys are in the inclusive range 7 through 19?','7, 11, 15, 19','11, 15','Start at 7 and follow the leaf links. Include 19, then stop before 23.',['7, 11, 15','7, 11, 15, 19, 23'],'bplus',null,'Inclusive means include both endpoints if present.']
  );
  const remainingIds=Array.from({length:rows.length-firstRemainingRow},(_,i)=>firstRemainingRow+i);
  const bounds=['O(1)','O(log n)','O(n)','O(n log n)','O(n²)','O(n³)'];
  for(const row of rows){
    if(row[0]==='Big O'&&!row[5])row[5]=bounds.filter(value=>value!==row[2]&&value!==row[3]).slice(0,2);
  }
  const finalTopics=[
    'Big O','Linked lists','Stacks and queues','Recursion','Sorting','Hash tables','Trees','BST','Heaps',
    'Huffman','Graph traversal','Minimum spanning trees','Shortest paths','A*','AVL trees','Skip lists',
    'B-trees','B+ trees','P vs. NP'
  ];
  const topicRows=new Map();
  rows.forEach(([label],id)=>{
    if(!topicRows.has(label))topicRows.set(label,[]);
    topicRows.get(label).push(id);
  });
  const finalRows=new Map(finalTopics.filter(label=>topicRows.has(label)).map(label=>[label,topicRows.get(label)]));
  const finalIds=[...finalRows.values()].flat();
  let currentSlot='session';
  const snippets = [
    ['sum','Sum an array','Write int sum(int a[], int n) using one pass. Test an empty array and negative values.','One loop over n entries: O(n).','int sum(int a[], int n) {\n    int total=0;\n    for(int i=0;i<n;i++) total+=a[i];\n    return total;\n}'],
    ['search','Search a linked list','Write a function returning 1 when target is in a singly linked list, otherwise 0. Test empty, first, last, and missing.','Follow next until a match or NULL: O(n) worst case.','int contains(const Node *p, int target) {\n    while(p!=NULL) {\n        if(p->value==target) return 1;\n        p=p->next;\n    }\n    return 0;\n}'],
    ['factorial','Recursive factorial','Write factorial for n >= 0 with a base case. Test n=0,1,4; int can overflow.','A base case stops recursion.','int factorial(int n) {\n    if(n<=1) return 1;\n    return n*factorial(n-1);\n}'],
    ['bst','Search a BST','Write a function that returns the matching node or NULL. Test empty, root, leaf, and absent key.','Compare one branch per node: O(height).','const Node *find(const Node *p, int key) {\n    while(p && p->key!=key)\n        p=key<p->key?p->left:p->right;\n    return p;\n}']
  ];
  function state() {
    if(!S.cs315Lab || typeof S.cs315Lab!=='object' || Array.isArray(S.cs315Lab)) S.cs315Lab={session:null};
    const lab=S.cs315Lab;
    lab.answers??={};lab.drafts??={};
    if(!Array.isArray(lab.attempts))lab.attempts=[];
    return lab;
  }
  function element(tag, parent, value) { const e=document.createElement(tag);if(value!==undefined)e.textContent=value;parent.appendChild(e);return e; }
  function button(parent, label, action) {const b=element('button',parent,label);b.onclick=action;return b;}
  function questionCode(parent, code) {
    if(!code)return;
    const pre=element('pre',parent);
    pre.className='code';
    element('code',pre,code);
  }
  function shell() {screen='cs315lab';LS=null;quiz=null;cur=null;activePrep=null;drawNav();view.replaceChildren();}
  const noteColumns=[
    [
      {id:'growth',title:'Big O growth order',lines:[
        'O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(n³) < O(2ⁿ)'
      ]},
      {id:'loops',title:'Read loops by hand',lines:[
        'Fixed work or one array access → O(1).',
        'Double or halve each step → O(log n).',
        'One full pass → O(n).',
        'n runs of a doubling loop → O(n log n).',
        'Two or three full nested loops → O(n²) or O(n³).',
        'A skipped loop has zero body runs. Add sequential costs, then keep the dominant term. For if/else worst case, use the costlier reachable branch.'
      ]},
      {id:'avl',title:'AVL rotations',lines:[
        'BF = height(left) - height(right). A node is balanced when BF is -1, 0, or +1.',
        'Walk upward and repair an unbalanced ancestor.',
        'LL → rotate right at the node.',
        'RR → rotate left at the node.',
        'LR → rotate left at the left child, then right at the node.',
        'RL → rotate right at the right child, then left at the node.',
        'After delete, BF 0 on the heavy child means one rotation. Keep checking above.'
      ]},
      {id:'factorial',title:'Factorial growth',optional:true,lines:[
        'O(n!) grows faster than O(2ⁿ). There are n! permutations.'
      ]}
    ],
    [
      {id:'hash',title:'Hash formulas',lines:[
        'm = table size. H(k) = k % m, or use the hash function given. Load factor α = entries / m.',
        'Start at i = 0 and take each index modulo m.',
        'Linear: (H(k) + i) % m',
        'Quadratic: (H(k) + i*i) % m',
        'Double: (H(k) + i*H2(k)) % m',
        'Example step: H2(k) = 7 - (k % 7). Use the given H2. Full coverage needs a nonzero step coprime to m.'
      ]},
      {id:'hash-search',title:'Hash search and deletion',lines:[
        'Chaining: inspect the bucket. Delete by unlinking the entry.',
        'Open addressing: follow the insertion probe path. Match = found. A never-used slot or exhausting the probe path = not found.',
        'Delete with a tombstone. Search skips it. Marking it empty could hide keys farther along the path.'
      ]},
      {id:'traversals',title:'Tree traversals',lines:[
        'Preorder: root, left, right.',
        'Inorder: left, root, right.',
        'Postorder: left, right, root.',
        'Level order: use a queue.',
        'For root 4 with children 2 and 7:',
        'Pre: 4 2 7 · In: 2 4 7 · Post: 2 7 4.',
        'Inorder on a BST visits keys in sorted order.'
      ]},
      {id:'selection',title:'Selection sort',optional:true,lines:[
        'Swap the smallest remaining key into the next slot. O(n²) comparisons.'
      ]}
    ],
    [
      {id:'stack-queue',title:'Stacks and queues',lines:[
        'Stack (LIFO): push, peek, pop at the top.',
        'Queue (FIFO): enqueue at the back. Peek or dequeue at the front.',
        'Circular index: (index + 1) % capacity.',
        'Empty if count = 0. Full if count = capacity.'
      ]},
      {id:'list-insert',title:'Linked list insert',lines:[
        'Front: newNode->next = head; head = newNode; Set tail too if the list was empty and you track tail.',
        'After p: newNode->next = p->next; p->next = newNode;',
        'Append: set newNode->next = NULL. If empty, set head and tail to newNode. Otherwise set tail->next = newNode; tail = newNode;'
      ]},
      {id:'list-delete',title:'Linked list delete',lines:[
        'Save victim. If removing head, set head = victim->next. Otherwise set prev->next = victim->next.',
        'When removing tail, set it to prev (NULL if empty). Free victim if heap-allocated.'
      ]},
      {id:'list-reverse',title:'Linked list reverse',lines:[
        'Start with prev = NULL and cur = head.',
        'While cur exists: save next = cur->next; then cur->next = prev; prev = cur; cur = next;',
        'Set head = prev and tail to the old head if tracked.'
      ]},
      {id:'heap-sort',title:'Heap sort',optional:true,lines:[
        'Build a max-heap. Swap root with the last slot, shrink, and sift down. O(n log n).'
      ]}
    ]
  ];
  const selectedNotes=new Set(noteColumns.flat().filter(note=>!note.optional).map(note=>note.id));

  function cheatSheetPage(back=homeLab){
    shell();
    const controls=element('div',view);controls.className='card cs315-note-controls noprint';
    button(controls,'Back',back);
    element('h2',controls,'CS 315 cheat sheet');
    element('p',controls,'Choose what to include. Preview and print one landscape page, 10 inches wide by 8 inches tall.');
    const choices=element('fieldset',controls);choices.className='cs315-note-choices';
    element('legend',choices,'Include on your sheet');
    const extras=element('fieldset',controls);extras.className='cs315-note-choices';
    element('legend',extras,'Optional extras');
    const print=button(controls,'Print cheat sheet',()=>window.print());
    print.className='primary';
    const preview=element('section',view);
    preview.className='cs315-note-preview';
    preview.setAttribute('aria-label','Live print preview');
    const sheet=element('div',preview);sheet.className='cs315-note-sheet';

    function updatePreview(){
      sheet.replaceChildren();
      element('h2',sheet,'CS 315 exam cheat sheet');
      const columns=element('div',sheet);columns.className='cs315-note-columns';
      for(const column of noteColumns){
        const notes=column.filter(note=>selectedNotes.has(note.id));
        if(!notes.length)continue;
        const group=element('div',columns);group.className='cs315-note-column';
        for(const note of notes){
          const section=element('section',group);
          element('h3',section,note.title);
          const list=element('ul',section);
          for(const line of note.lines){
            const item=element('li',list);
            for(const part of line.split(/(\w+->\w+)/g)){
              if(part.includes('->'))element('code',item,part);
              else item.append(part);
            }
          }
        }
      }
      if(!selectedNotes.size)element('p',sheet,'Choose an item to start your sheet.');
      print.disabled=!selectedNotes.size;
    }

    const notes=noteColumns.flat();
    for(const note of notes){
      const label=element('label',note.optional?extras:choices);
      const check=element('input',label);
      check.type='checkbox';
      check.checked=selectedNotes.has(note.id);
      label.append(' '+note.title);
      check.onchange=()=>{
        if(check.checked)selectedNotes.add(note.id);
        else selectedNotes.delete(note.id);
        updatePreview();
      };
    }
    updatePreview();
  }

  function homeLab() {
    shell();const p=state(),card=element('div',view);card.className='card';
    element('h2',card,'CPSC 315 · Fall 2026 exam practice');
    element('p',card,'Practice based on your past quiz formats. Cumulative review includes every final-review area. These are original study prompts.');
    element('p',card,Object.keys(p.answers).length+' distinct questions tried · '+p.attempts.length+' completed sessions. Answers and code drafts save in this browser and are included in Settings → Show my progress code.');
    const actions=element('div',card);actions.className='row cs315-practice-actions';
    button(actions,'Final Cram',cramHome);
    button(actions,'Cumulative final review (25)',()=>start('exam'));
    button(actions,p.assessments?.paperExam?'Resume exam':'Exam mode',()=>assessmentSetup('paperExam'));
    button(actions,p.assessments?.speed?'Resume speed round':'Kahoot-style speed round',()=>assessmentSetup('speed'));
    button(actions,'Review again',reviewAgain);
    button(actions,'Mixed five questions',()=>start('quiz'));
    if (window.CS315Offline) button(actions,'Offline hash tables and quicksort',()=>window.CS315Offline.open(view,shell,homeLab));
    button(actions,'Write C code',codingHome);
    button(actions,'Draw it',drawIt);
    button(actions,'Cheat sheet',()=>cheatSheetPage());
    const resumeHash=p.hashSession&&!p.hashSession.finished;
    button(actions,resumeHash?'Resume hash table questions':'Hash table questions',
      ()=>resumeHash?resume('hashSession'):begin('hash',hashPaperIds));
    button(actions,'Hash table practice',hashPractice);
    const resumeTree=p.treeSession&&!p.treeSession.finished;
    button(actions,resumeTree?'Resume tree questions':'Tree questions',
      ()=>resumeTree?resume('treeSession'):begin('tree',treePaperIds));
    const resumeBigO=p.bigoCodeSession&&!p.bigoCodeSession.finished;
    button(actions,resumeBigO?'Resume Big O code reading':'Big O code reading',
      ()=>resumeBigO?resume('bigoCodeSession'):begin('bigoCode',bigoCodeIds));
    const resumeStackQueue=p.stackQueueSession&&!p.stackQueueSession.finished;
    button(actions,resumeStackQueue?'Resume stack and queue tracing':'Stack and queue tracing',
      ()=>resumeStackQueue?resume('stackQueueSession'):begin('stackQueue',stackQueueIds));
    button(actions,p.assessments?.avl?'Resume AVL rotation practice':'AVL rotation practice',avlPractice);
    const resumeGraph=p.graphSession&&!p.graphSession.finished;
    button(actions,resumeGraph?'Resume graph questions':'Graph questions',
      ()=>resumeGraph?resume('graphSession'):begin('graphs',graphIds));
    button(actions,p.assessments?.shortFacts?'Resume short facts':'Short facts',shortFactsPractice);
    button(actions,p.assessments?.remaining?'Resume remaining topics':'Remaining topics',remainingPractice);
    button(actions,'Completed attempts',attemptHistory);
    if(p.session&&!p.session.finished)button(actions,'Resume saved questions',()=>resume('session'));
    const topics=element('div',card);topics.className='cs315-practice-topics';
    const label=element('label',topics,'Focus on a topic');
    const select=element('select',label);
    select.setAttribute('data-inline-search','Search practice topics');
    element('option',select,'Choose a topic').value='';
    for(const topic of topicRows.keys())element('option',select,topic).value=topic;
    button(topics,'Practice this topic',()=>{if(select.value)start('quiz',select.value);});
    element('p',card,'Rule → worked example → explain the answer. Use C coding practice to write functions in the style of your allowed cheat sheet.');
  }
  function shuffled(list) {
    const items=list.slice();
    for(let i=items.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [items[i],items[j]]=[items[j],items[i]];
    }
    return items;
  }
  function resume(slot){
    currentSlot=slot;drawQuestion();
  }
  function begin(mode,ids){
    currentSlot={cram:'cramSession',hash:'hashSession',tree:'treeSession',bigoCode:'bigoCodeSession',stackQueue:'stackQueueSession',graphs:'graphSession'}[mode]||'session';
    const p=state();
    recoverReview(p,p[currentSlot]);
    const options=Object.fromEntries(ids.map(id=>[
      id,shuffled(Array.from({length:2+(rows[id][5]?.length||0)},(_,index)=>index))
    ]));
    p[currentSlot]={mode,ids,options,index:0,selected:{},finished:false};save();drawQuestion();
  }
  function cumulativeIds(count){
    const pool=shuffled(rows.map((_,id)=>id));
    const required=finalTopics.map(label=>pool.find(id=>rows[id][0]===label)).filter(id=>id!==undefined);
    const included=new Set(required);
    const extras=pool.filter(id=>!included.has(id)&&(finalTopics.includes(rows[id][0])||rows[id][0]==='Graphs'));
    return shuffled(required.concat(extras.slice(0,count-required.length)));
  }
  function start(mode,topic) {
    if(mode==='exam'){begin(mode,cumulativeIds(25));return;}
    const pool=shuffled(topic?topicRows.get(topic):rows.map((_,id)=>id));
    if(topic){
      const answers=state().answers;
      pool.sort((a,b)=>(answers[a]?.at??0)-(answers[b]?.at??0));
    }
    begin(mode,pool.slice(0,5));
  }
  function need(id){
    const answer=state().answers[id];
    return !answer?1:answer.correct?2:0;
  }
  function oldestFirst(ids){
    const answers=state().answers;
    return shuffled(ids).sort((a,b)=>need(a)-need(b)||(answers[a]?.at||0)-(answers[b]?.at||0));
  }
  function cramRound(){
    // Give each area one place in the queue before taking more questions from it.
    const best=[...finalRows.values()].map(ids=>oldestFirst(ids)[0]);
    begin('cram',oldestFirst(best).slice(0,12));
  }
  function cramHome(){
    shell();
    const p=state(),card=element('div',view);card.className='card';
    button(card,'Back to exam practice',homeLab).className='cs315-practice-back';
    element('h2',card,'CS 315 Final Cram');
    element('p',card,'Stick to your final-review list. Get an explanation after every answer, then revisit what you missed.');
    element('p',card,'Your course review lists one 8 × 10 inch sheet of notes, with both sides available for the final.');
    const missed=finalIds.filter(id=>need(id)===0);
    const practiced=[...finalRows.values()].filter(ids=>ids.some(id=>need(id)!==1)).length;
    element('p',card,practiced+' of '+finalRows.size+' review areas practiced · '+missed.length+' questions to retry');
    const actions=element('div',card);actions.className='row cs315-practice-actions';
    button(actions,'Completed attempts',attemptHistory);
    if(p.cramSession&&!p.cramSession.finished){
      button(actions,'Resume Final Cram',()=>resume('cramSession'));
    }else{
      button(actions,'Start focused round (12)',cramRound);
      if(missed.length)button(actions,'Practice missed questions ('+missed.length+')',()=>begin('cram',oldestFirst(missed).slice(0,12)));
      const topics=element('div',card);topics.className='cs315-practice-topics';
      const label=element('label',topics,'Focus on one final topic');
      const select=element('select',label);
      select.setAttribute('data-inline-search','Search Final Cram topics');
      for(const topic of new Set([...finalRows.keys(),...topicRows.keys()]))element('option',select,topic).value=topic;
      select.value=finalRows.keys().next().value;
      button(topics,'Start topic round',()=>{
        const ids=topicRows.get(select.value);
        if(ids)begin('cram',oldestFirst(ids).slice(0,5));
      });
    }
    const detail=element('details',card);detail.className='cs315-practice-progress';element('summary',detail,'Final-review progress');
    const list=element('ul',detail);
    for(const [topic,ids] of finalRows){
      const tried=ids.filter(id=>need(id)!==1),wrong=tried.filter(id=>need(id)===0).length;
      const status=!tried.length?'Not practiced':wrong?wrong+' to retry':tried.length+' correct on the latest attempt';
      element('li',list,topic+' · '+status);
    }
  }
  function optionText(row,option){
    return option<2?row[2+option]:row[5][option-2];
  }
  function drawQuestion() {
    const s=state()[currentSlot];if(!s||s.finished){(currentSlot==='cramSession'?cramHome:homeLab)();return;}if(s.index>=s.ids.length){finish();return;}
    shell();const card=element('div',view);card.className='card';
    if(s.mode==='cram')button(card,'Back to Final Cram',cramHome);
    else button(card,'Back to practice',homeLab);
    const id=s.ids[s.index],r=rows[id],choice=s.selected[id];
    element('p',card,'Question '+(s.index+1)+' / '+s.ids.length+' · '+r[0]);
    const prompt=r[1];
    element('h2',card,prompt);
    if(r[9])drawTreePrompt(card,r[9]);
    questionCode(card,r[7]);
    if(r[8]&&s.mode!=='exam'){
      const hint=element('details',card);
      element('summary',hint,'Show hint');
      element('p',hint,r[8]);
    }
    const order=s.options[id];
    const options=order.map(option=>optionText(r,option));
    options.forEach((text,i)=>{const b=button(card,text,()=>choose(i));b.disabled=choice!==undefined;});
    const unknown=button(card,"🤷 I don't know",()=>choose(-1));unknown.disabled=choice!==undefined;
    window.studyUpgrades?.addReadAloud?.(card,()=>[prompt,r[9]?treeDescription(treeFromSlots(r[9])):'',...options.map((text,i)=>'Option '+(i+1)+': '+text)].filter(Boolean).join('. '),'Read question');
    const correct=choice!==undefined&&order[choice]===0;
    const feedback=choice===undefined?'':s.mode==='exam'?(choice<0?"I don't know recorded as incorrect. Review the explanation at the end.":'Answer recorded. Review the explanations at the end.'):(correct?'Correct. ':choice<0?"I don't know. Answer: ":'Review: ')+r[2]+'. '+r[4];
    const status=element('p',card,feedback);status.setAttribute('role','status');
    if(correct&&s.mode!=='exam')status.className='answer-correct';
    if(feedback&&s.mode!=='exam'){
      window.studyUpgrades?.addReadAloud?.(card,()=>feedback,'Read explanation',{groupLabel:'Explanation playback'});
    }
    const actions=element('div',card);actions.className='row';
    if(feedback&&!correct&&s.mode!=='exam')offerLabWalk(card,id,undefined,{actionRow:actions});
    const previous=button(actions,'Previous question',()=>{s.index--;save();drawQuestion();});previous.disabled=s.index===0;
    const next=button(actions,s.index===s.ids.length-1?'See results':'Next question',()=>{s.index++;save();drawQuestion();});next.disabled=choice===undefined;
  }
  function relatedRows(id) {
    const group=topicRows.get(rows[id][0])||[];
    const related=group.filter(candidate=>candidate!==id);
    return shuffled(related.length?related:rows.map((_,i)=>i).filter(i=>i!==id)).slice(0,5);
  }
  // These row IDs are permanent because saved attempts use the same indices.
  const labRowWalks={
    36:["primNext",{"edges":[["B","C",4],["A","D",6]],"included":["A","B"]}],
    39:["relax",{"from":"A","to":"B","fromDistance":3,"toDistance":9,"weight":2}],
    87:["postfixValue",{"post":"8 3 - 2 *"}],
    102:["graphTrace",{"mode":"bfs","graph":{"edges":[["A","B"],["A","C"],["B","D"],["C","E"]]}}],
    104:["graphTrace",{"mode":"mst","graph":{"edges":[["A","B",1],["A","C",3],["B","C",2],["C","D",4],["B","D",6]]}}],
    105:["primNext",{"edges":[["A","B",1],["A","C",3],["B","C",2],["C","D",4],["B","D",6]],"included":["A","B"]}],
    108:["relax",{"from":"B","to":"A","fromDistance":2,"toDistance":7,"weight":1,"format":"predecessor"}],
    113:["avlSequence",{"keys":[10,30,20]}],
    134:["structureProgram",{"queue":["A","B","C"],"ops":[["dequeue"],["enqueue","D"],["dequeue",true],["dequeue",true]],"format":"comma"}],
    136:["postfixValue",{"post":"12 4 2 * -"}],
    157:["avlSequence",{"keys":[30,10,20]}],
    179:["graphTrace",{"mode":"dfs","graph":{"edges":[["A","B"],["A","C"],["B","D"],["C","E"],["D","E"]]}}],
    182:["graphTrace",{"mode":"mst","graph":{"edges":[["A","B",2],["A","C",5],["B","C",3],["B","D",6],["C","D",4]]}}],
    183:["primNext",{"edges":[["A","B",1],["A","C",7],["B","D",4],["C","D",2]],"included":["A","B"]}],
    186:["relax",{"from":"U","to":"V","fromDistance":7,"toDistance":9,"weight":4}],
    243:["bstRootSuccessor",{slots:rows[243][9]}],
    244:["fixedLoop",{"start":6,"limit":6,"stride":1}],
    245:["fixedLoop",{"start":6,"limit":6,"stride":1,"tight":"1"}],
    246:["fixedLoop",{"start":0,"limit":0,"mode":"doOnce"}],
    249:["fixedLoop",{"start":1,"limit":20,"mode":"double","output":"values"}],
    250:["fixedLoop",{"start":1,"limit":9,"mode":"double","tight":"log n"}],
    251:["fixedLoop",{"start":20,"limit":1,"mode":"halve","output":"values"}],
    252:["fixedLoop",{"start":9,"limit":0,"stride":2,"mode":"subtract","tight":"n"}],
    254:["fixedLoop",{"start":0,"limit":5,"mode":"triangle"}],
    259:["structureProgram",{"ops":[["push",5],["push",8],["pop",true],["push",3],["push",6],["pop",true],["pop",true]]}],
    260:["structureProgram",{"ops":[["push",4],["push",12],["peek"],["pop",true],["pop",true]]}],
    261:["structureProgram",{"ops":[["push",4],["push",9],["pop",true],["push",12],["pop",true],["pop",true]]}],
    262:["structureProgram",{"ops":[["push",3],["push",5],["pop"],["push",6],["push",7],["pop"]],"format":"stack"}],
    264:["structureProgram",{"ops":[["enqueue",6],["enqueue",2],["dequeue",true],["enqueue",8],["dequeue",true],["dequeue",true]]}],
    265:["structureProgram",{"ops":[["enqueue",31],["enqueue",46],["front"],["dequeue",true],["dequeue",true]]}],
    267:["structureProgram",{"queue":[42,17],"ops":[["dequeue",true],["dequeue",true]]}],
    269:["structureProgram",{"ops":[["push",10],["push",20],["push",30],["stackToQueue"],["stackToQueue"],["enqueue",40],["dequeue",true],["dequeue",true],["dequeue",true]]}],
    270:["structureProgram",{"queue":[2,9],"ops":[["queueToStack"],["queueToStack"],["pop",true],["pop",true]]}],
    283:["relax",{"from":"C","to":"B","fromDistance":2,"toDistance":6,"weight":1}],
    285:["primNext",{"edges":[["A","C",7],["B","D",4],["C","D",1]],"included":["A","B"],"format":"words"}],
    31:['hashRule',{kind:'linear',input:['Home h','Table size'],answer:'(h+1)%size'}],
    93:['hashRule',{kind:'tombstone',input:['Search path','Deleted slot'],answer:'Continue probing'}],
    205:['hashRule',{kind:'chaining',input:['10 → 17 → 24 → NULL','Delete 17'],answer:'10 → 24 → NULL'}],
    206:['hashRule',{kind:'empty',input:['DEL','Different key','Never used'],answer:'At the never-used slot'}],
    223:['hashRule',{kind:'collision',input:['(key × 3) % 10','Compare keys'],answer:'1 and 11'}],
    228:['hashRule',{kind:'zero',input:['Key 20','Stride 0','Occupied home'],answer:'Every probe returns to its home'}],
    232:['hashRule',{kind:'perfect',input:['Keys 1, 4, 6','Size 10'],answer:'key % 10'}],
    233:['hashRule',{kind:'probes',input:['Four collisions','Then an empty slot'],answer:'5'}],
    92:['hashTable',{size:7,keys:[12,19,26],output:'index'}],
    168:['hashTable',{size:11,entries:{2:'occupied',3:'occupied'},keys:[13],method:'quadratic',output:'number'}],
    169:['hashLoad',{size:8,keys:24}],
    170:['hashPositions',{size:7,home:6,stride:3,count:3,output:'last'}],
    171:['hashPositions',{size:10,home:1,stride:4,untilRepeat:true,output:'count'}],
    172:['hashChain',{size:5,keys:[7,12,8],bucket:2}],
    200:['hashTable',{size:7,keys:[6,13,20]}],
    201:['hashTable',{size:7,entries:{6:'DEL',0:13,1:20},keys:[20],action:'search',output:'indices'}],
    202:['hashTable',{size:7,entries:{6:'DEL',0:13},keys:[20],output:'reserved'}],
    203:['hashPositions',{size:7,home:6,method:'quadratic',count:3}],
    204:['hashPositions',{size:7,home:13%7,stride:5-(13%5),count:3,output:'slot'}],
    207:['hashHome',{size:7,key:25}],
    208:['hashHome',{size:7,key:14}],
    209:['hashHome',{size:10,key:47}],
    210:['hashTable',{size:10,keys:[23]}],
    211:['hashTable',{size:10,entries:{3:23},keys:[43],output:'indices'}],
    212:['hashTable',{size:10,keys:[23,43,13,33],output:'slice',slice:[3,7]}],
    213:['hashPositions',{size:7,home:2,method:'quadratic',count:3}],
    214:['hashTable',{size:7,keys:[6,13,20],method:'quadratic'}],
    215:['hashParameters',{size:11,key:29,prime:7}],
    216:['hashTable',{size:11,entries:{7:18,2:24},keys:[29],method:'double'}],
    217:['hashTable',{size:10,entries:{3:23,4:43},keys:[43],action:'search',output:'search'}],
    218:['hashTable',{size:10,entries:{3:23,4:43},keys:[13],action:'search',output:'search'}],
    219:['hashTable',{size:10,entries:{4:43},keys:[43],action:'search',output:'stop'}],
    220:['hashTable',{size:10,entries:{3:'DEL',4:43},keys:[43],action:'search',output:'keep'}],
    221:['hashLoad',{size:10,keys:4,deleted:2}],
    222:['hashHome',{size:10,key:11,factor:2,prefix:'Slot '}],
    224:['hashTable',{size:10,keys:[1,11,21],options:{homeFactor:2}}],
    225:['hashTable',{size:10,keys:[1,11,21,31],method:'quadratic',options:{homeFactor:3}}],
    226:['hashParameters',{size:10,key:11,homeFactor:2,stepFactor:3,style:'labels'}],
    227:['hashTable',{size:10,keys:[1,11,21,31],method:'double',options:{homeFactor:2,stepFactor:3}}],
    229:['hashPositions',{size:10,home:4,stride:6,untilRepeat:true,output:'count'}],
    230:['hashTable',{size:10,entries:{2:1,5:'DEL',8:21},keys:[21],method:'double',options:{homeFactor:2,stepFactor:3},action:'search',output:'search'}],
    231:['hashTable',{size:10,entries:{2:'occupied',5:'DEL'},keys:[11],method:'double',options:{homeFactor:2,stepFactor:3},action:'search',output:'search'}],
    73:['sortFixed',{kind:'merge',left:[2,7],right:[1,5],limit:2}],
    90:['sortFixed',{kind:'insertion',input:[3,7,2,5],passes:2}],
    126:['sortFixed',{kind:'bubble',input:[4,1,3,2]}],
    127:['sortFixed',{kind:'mergeRemaining',left:[2,7,9],right:[1,5,8],limit:3}],
    95:['treeFormula',{kind:'parent',n:8}],
    143:['treeFormula',{kind:'leaves',n:5}],
    98:['heapFixed',{heap:[3,7,5,11,9],insertKey:2}],
    99:['heapFixed',{heap:[2,6,4,9,8,7]}],
    173:['heapFixed',{heap:[3,6,5,9,8],insertKey:2}],
    174:['heapFixed',{heap:[12,9,10,4,6,8],action:'max'}],
    176:['heapFixed',{heap:[2,6,4,9,8,7],action:'decrease',index:4,value:1}],
    177:['heapFixed',{heap:Array(9).fill(null),action:'lastParent'}],
    296:['heapFixed',{heap:[16,7,4],action:'smallerChild'}],
    69:['btreeFixed',{kind:'range',keys:[10,20],target:15,format:'interval'}],
    70:['btreeFixed',{kind:'split',keys:[4,8,12]}],
    117:['btreeFixed',{kind:'split',keys:[24,28,35],parents:[20]}],
    165:['btreeFixed',{kind:'range',keys:[12,30,48],target:44}],
    166:['btreeFixed',{kind:'split',keys:[10,20],target:15}],
    167:['btreeFixed',{kind:'capacity',order:5}],
    289:['btreeFixed',{kind:'capacity',order:6}],
    291:['btreeFixed',{kind:'split',keys:[12,18,24,31]}],
    40:['huffmanFixed',{kind:'first',weights:[2,4,7,9]}],
    41:['huffmanFixed',{kind:'pair',weights:[6,7,9]}],
    42:['huffmanFixed',{kind:'decode',table:{A:'0',B:'10',C:'110',D:'111'},word:'101100'}],
    43:['huffmanFixed',{kind:'length',table:{A:'0',B:'10',C:'110',D:'111'},word:'ABDA'}],
    45:['huffmanFixed',{kind:'weighted',weights:[[5,3]]}],
    100:['huffmanFixed',{kind:'total',weights:[1,1,3,5]}],
    101:['huffmanFixed',{kind:'decode',table:{A:'0',B:'10',C:'110',D:'111'},word:'0110',style:'sentence'}],
    144:['huffmanFixed',{kind:'decode',table:{A:'0',B:'10',C:'110',D:'111'},word:'110010111'}],
    145:['huffmanFixed',{kind:'pair',weights:[5,7,11]}],
    146:['huffmanFixed',{kind:'weighted',weights:[[8,1],[4,2],[2,2]]}],
    301:['huffmanFixed',{kind:'weights',weights:[6,8,12]}]
  };
  for(const [id,[family,data]] of Object.entries(labRowWalks)){
    window.CS315Walk?.registerFixed(rows[id][1],rows[id][2],rows[id][7],[family,family==='fixedLoop'?{...data,code:rows[id][7]}:data]);
  }
  function labRowTrace(id){
    const spec=labRowWalks[id];
    if(!spec)return;
    const [family,data]=spec;
    return window.CS315Walk?.compute(family,family==='fixedLoop'?{...data,code:rows[id][7]}:data);
  }

  function offerLabWalk(parent,id,retry,options){
    if(labRowWalks[id])window.StudyWalk?.offer(parent,()=>labRowTrace(id)?.steps,retry,options);
    else window.StudyWalk?.offerExplanation(parent,rows[id][4]);
  }
  function choose(i) {
    const p=state(),s=p[currentSlot],id=s.ids[s.index];if(s.selected[id]!==undefined)return;
    if(i< -1||i>=s.options[id].length)return;
    s.selected[id]=i;
    const correct=i>=0&&s.options[id][i]===0;
    p.answers[id]={correct,attempts:(p.answers[id]?.attempts||0)+1,at:Date.now()};
    if(!correct){
      const row=rows[id];
      const topics={'Big O':'bigo','Sorting':'sort','Linked lists':'ll','Recursion':'recur','Trees':'tree',
        'Huffman':'huffman','Sets':'sets','Graphs':'graph','AVL trees':'avl','Skip lists':'skip',
        'B-trees':'btree','Stacks and queues':'stack','Hash tables':'hash','Heaps':'heap'};
      markQuestionForReview(row[6]||topics[row[0]],'cs315lab|'+id,row[1],row[2],row[4]);
    }
    save();drawQuestion();
    if(s.mode!=='exam'){
      if(correct)window.playCorrectChime?.();
      else if(i<0)window.playReviewChime?.();
    }
  }
  function finish() {
    const p=state(),s=p[currentSlot],review=reviewAnswers(s);
    const attempt={at:Date.now(),mode:s.mode,score:review.filter(q=>q.answer===0).length,total:review.length,review};
    s.finished=true;
    p.attempts.push(attempt);
    save();
    drawResults(attempt);
  }
  function reviewAnswers(session) {
    return session.ids.map(id=>{
      const options=session.options[id];
      const selected=session.selected[id];
      return {id,options:[...options],answer:selected===-1?-1:options[selected]??null};
    });
  }
  function recoverReview(p,session) {
    if(!session?.finished||['hash','tree','bigoCode','stackQueue','graphs'].includes(session.mode))return;
    // Quiz and exam share a slot, so only the last completion in that slot can match.
    const attempt=p.attempts.slice().reverse().find(a=>!a.assessment&&!['hash','tree','bigoCode','stackQueue','graphs'].includes(a.mode)&&(a.mode==='cram')===(session.mode==='cram'));
    if(!attempt||attempt.review||attempt.mode!==session.mode||attempt.total!==session.ids.length)return;
    const review=reviewAnswers(session);
    if(attempt.score===review.filter(q=>q.answer===0).length)attempt.review=review;
  }
  function attemptHistory() {
    const p=state();
    recoverReview(p,p.session);
    recoverReview(p,p.cramSession);
    shell();
    const card=element('div',view);card.className='card';
    element('h2',card,'Completed attempts');
    button(card,'Back to practice',homeLab);
    if(!p.attempts.length)element('p',card,'Complete a quiz, exam, or Final Cram round to see it here.');
    const modes={exam:'Cumulative final review',quiz:'Practice quiz',cram:'Final Cram',hash:'Hash table questions',tree:'Tree questions',bigoCode:'Big O code reading',stackQueue:'Stack and queue tracing',graphs:'Graph questions',...assessmentNames};
    const list=element('ul',card);
    for(const attempt of p.attempts.slice().reverse()){
      const item=element('li',list);
      const date=new Date(attempt.at).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
      const label=modes[attempt.mode]+' · '+date+' · '+attempt.score+' / '+attempt.total;
      if(attempt.review)button(item,label,()=>drawResults(attempt,true));
      else element('span',item,label+' · Score only');
      if(attempt.review)item.setAttribute('data-review-topics',attempt.review.map(q=>attempt.assessment?assessmentQuestion(q.ref).title:rows[q.id]?.[0]).join(' '));
    }
    window.choiceSearch?.addListSearch(list,'li',{label:'Search completed attempts',noun:'attempt',minimum:5,
      fields:item=>[item.textContent,item.getAttribute('data-review-topics')||'']});
  }
  function drawResults(attempt,fromHistory=false) {
    if(attempt.assessment){assessmentResults(attempt,fromHistory);return;}
    shell();
    const card=element('div',view);card.className='card';
    element('h2',card,attempt.score+' / '+attempt.total);
    if(fromHistory)button(card,'Back to completed attempts',attemptHistory);
    else if(attempt.mode==='cram'){
      const missed=attempt.review.filter(q=>q.answer!==0).map(q=>q.id);
      const topics=[...new Set(missed.map(id=>rows[id][0]))];
      element('p',card,topics.length?'Review '+topics.join(', ')+'.':'You got every question in this round right.');
      if(missed.length)button(card,'Retry this round’s misses ('+missed.length+')',()=>begin('cram',shuffled(missed)));
      button(card,'Back to Final Cram',cramHome);
    }else button(card,'Back to practice',homeLab);
    if(!fromHistory)button(card,'Completed attempts',attemptHistory);
    attempt.review.forEach(({id,options,answer})=>{
      const r=rows[id],d=element('details',card),correct=answer===0;
      if(!correct)d.open=true;
      const summary=element('summary',d,(correct?'Correct: ':'Review: ')+r[0]+' · '+r[1]);
      if(correct)summary.className='answer-correct';
      if(r[9])drawTreePrompt(d,r[9]);
      questionCode(d,r[7]);
      const choices=element('ol',d);
      options.forEach(option=>element('li',choices,optionText(r,option)));
      const yours=answer===null?'Skipped':answer===-1?"I don't know":optionText(r,answer);
      const answers='Your answer: '+yours+'. Correct: '+r[2]+'.';
      element('p',d,answers);
      element('p',d,r[4]);
      if(!correct)offerLabWalk(d,id,()=>begin(attempt.mode==='cram'?'cram':'quiz',relatedRows(id)));
      window.studyUpgrades?.addReadAloud?.(d,()=>[r[1],answers,r[4]].join(' '),'Read review',{groupLabel:'Question review playback'});
    });
  }

  const drawExercises=[
    {name:'Hash tables: Linear probing',method:'linear',size:10,keys:[23,43,13,33]},
    {name:'Hash tables: Quadratic probing',method:'quadratic',size:7,keys:[6,13,20]},
    {name:'Hash tables: Double hashing',method:'double',size:7,keys:[6,13,20,48]},
    {name:'Linked lists: Insert a node',listArgs:["insert",[12,30],21,1],prompt:'Start with HEAD → 12 → 30 → NULL. Insert 21 after 12.',
      order:[12,21,30],steps:['Set 21.next to 30 so the tail stays connected.','Set 12.next to 21. HEAD still points to 12. The last node points to NULL.']},
    {name:'Linked lists: Delete a node',listArgs:["delete",[12,21,30],21,1],prompt:'Start with HEAD → 12 → 21 → 30 → NULL. Delete 21.',
      order:[12,30],steps:['Set 12.next to 30 so the link skips 21.','Remove 21. HEAD still points to 12 and 30.next is NULL.']},
    {name:'Hash tables: Linear probing with key * 2',method:'linear',size:10,homeFactor:2,keys:[1,11,21]},
    {name:'Hash tables: Quadratic probing with key * 3',method:'quadratic',size:10,homeFactor:3,keys:[1,11,21,31]},
    {name:'Hash tables: Double hashing with key * 3 step',method:'double',size:10,homeFactor:2,stepFactor:3,keys:[1,11,21,31]},
    {name:'Hash tables: Double hashing with a repeating path',method:'double',size:10,homeFactor:2,stepFactor:3,keys:[2,12,22,32,42,52]}
  ];


  const traversalTree=[40,20,60,10,30,50,null];
  const fullTree=[40,20,60,10,30,50,70];
  const insertTree=[40,20,60,10,null,50,70];
  const invalidTree=[40,20,60,10,45,50,70];
  drawExercises.push(
    {name:'Trees: Inorder',tree:traversalTree,traversal:'in',prompt:'Write the inorder traversal of this tree.',
      hint:'Left subtree, node, right subtree.',
      steps:['Finish the left subtree: 10, 20, 30.','Visit root 40.','Finish the right subtree: 50, 60.']},
    {name:'Trees: Preorder',tree:traversalTree,traversal:'pre',prompt:'Write the preorder traversal of this tree.',
      hint:'Node, left subtree, right subtree.',
      steps:['Visit root 40 first.','Finish the left subtree: 20, 10, 30.','Finish the right subtree: 60, 50.']},
    {name:'Trees: Postorder',tree:traversalTree,traversal:'post',prompt:'Write the postorder traversal of this tree.',
      hint:'Left subtree, right subtree, node.',
      steps:['Finish the left subtree: 10, 30, 20.','Finish the right subtree: 50, 60.','Visit root 40 last.']},
    {name:'Trees: Valid BST check',tree:traversalTree,checkBST:true,prompt:'Is this a valid BST? Enter 1 for yes or 0 for no. If invalid, write the key that breaks the rule.',
      hint:'A node must fit the limits from all its ancestors.',
      steps:['Everything left of 40 is below 40, and everything right is above 40.','Each smaller subtree follows the same rule. Enter 1 and leave the second box blank.']},
    {name:'Trees: Find the BST violation',tree:invalidTree,checkBST:true,prompt:'Is this a valid BST? Enter 1 for yes or 0 for no. If invalid, write the key that breaks the rule.',
      hint:'A key can fit its parent and still break a rule from higher up.',
      steps:['Follow the left link from 40. All keys there must be below 40.','45 is right of 20, but it is still left of 40 and too large. Enter 0 and 45.']},
    {name:'Trees: BST insert',tree:insertTree,insertKey:30,prompt:'Insert 30 into this BST. Draw the tree after insertion.',
      hint:'Compare 30 to 40, then to the next node.',
      steps:['30 is less than 40. Go left to 20.','30 is greater than 20. Put 30 at its empty right link. Keep the other links.']},
    {name:'Trees: BST delete a leaf',tree:fullTree,deleteKey:10,prompt:'Delete leaf 10. Draw the resulting tree.',
      hint:'A leaf has no children to reconnect.',
      steps:['Follow 40 left to 20, then left again to 10.','Set the left link of 20 to NULL. Keep every other node in place.']},
    {name:'Trees: BST delete with one child',tree:insertTree,deleteKey:20,prompt:'Delete 20, which has one child. Draw the resulting tree.',
      hint:'The parent should point directly to the surviving child.',
      steps:['Find 20 at the left link of 40. Its only child is 10.','Point the left link of 40 to 10. Remove 20.']},
    {name:'Trees: BST delete with two children',tree:fullTree,deleteKey:40,prompt:'Delete 40 using its inorder successor. Draw the resulting tree.',
      hint:'The successor is the smallest key in the right subtree.',
      steps:['Go right to 60, then left to 50. This is the successor.','Replace 40 with 50. Remove the old 50, leaving the left link of 60 empty.']}
  );

  const traversalGraph={weighted:false,edges:[['A','B'],['A','C'],['B','D'],['C','D'],['D','E']]};
  const distanceGraph={edges:[['A','B',6],['A','C',2],['B','C',1],['B','D',2],['C','D',7],['D','E',1]]};
  drawExercises.push(
    {name:'Graphs: BFS order',graph:traversalGraph,algorithm:'bfs',
      prompt:'Start BFS at A. Add unvisited neighbors to the queue in alphabetical order.',
      hint:'Mark a vertex when you put it in the queue.',
      steps:['Visit A. Put B and C in the queue.', 'Visit B and put D behind C. Visit C next. D is already queued.',
        'Visit D and add E. Visit E last.']},
    {name:'Graphs: DFS order',graph:traversalGraph,algorithm:'dfs',
      prompt:'Start recursive DFS at A. Follow unvisited neighbors in alphabetical order.',
      hint:'Follow one branch as far as possible, then backtrack.',
      steps:['Visit A, then B. From B, follow D.', 'From D, choose C before E. C has no unvisited neighbor.',
        'Return to D, then visit E.']},
    {name:'Graphs: Dijkstra distances',graph:distanceGraph,algorithm:'dijkstra',
      prompt:'Run Dijkstra from A. Fill the final shortest distance from A to each vertex.',
      hint:'Start with A at zero and the other distances at infinity. Finalize the smallest tentative distance first.',
      steps:['Finalize A at 0. Write B = 6 and C = 2.', 'Finalize C at 2. Update B to 3 and write D = 9.',
        'Finalize B at 3. Improve D to 5.', 'Finalize D at 5. Write E = 6, then finalize E.',
        'The shortest path to E is A → C → B → D → E. Its cost is 2 + 1 + 2 + 1 = 6.']}
  );

  drawExercises.push(
    {name:'Heaps: Insert into a min-heap',heap:[6,10,8,19,13,11],insertKey:3,
      prompt:'Insert 3 into the min-heap shown. Fill the tree after sifting up.',
      hint:'Append at the next open spot. Compare with the parent.',
      steps:['Put 3 at index 6, the right child of 8.', 'Swap 3 with 8 because 3 is smaller.',
        'Swap 3 with the root, 6. The resulting array is [3, 10, 6, 19, 13, 11, 8].']},
    {name:'Heaps: Remove the minimum',heap:[2,4,7,9,6,10,12],
      prompt:'Remove the minimum from the heap shown. Fill the tree after sifting down.',
      hint:'Move the last value to the root and compare with the smaller child.',
      steps:['Remove 2. Move the last value, 12, to the root and erase its old slot.',
        'The root children are 4 and 7. Swap 12 with 4.',
        'The children of 12 are now 9 and 6. Swap with 6. The resulting array is [4, 6, 7, 9, 12, 10].']}
  );

  drawExercises.push(
    {title:'Sorting: Bubble pass',sortArgs:["bubble",[7,3,8,2,5],1],prompt:'Start with [7, 3, 8, 2, 5]. Run one bubble-sort pass from left to right.',
      answers:[3,7,2,5,8],directions:'Write the array after one full pass.',hint:'Compare neighbors and swap if the left value is larger.',
      steps:['Swap 7 and 3. Keep 7 and 8 in place when you compare them.', 'Swap 8 with 2, then 8 with 5.',
        'The largest value, 8, now sits at the end. Stop after this pass.']},
    {title:'Sorting: Insertion step',sortArgs:["insertion",[2,6,9,4,8],3],prompt:'Start with [2, 6, 9, 4, 8]. The first three values are already sorted. Insert 4 into that sorted part.',
      answers:[2,4,6,9,8],directions:'Write the entire array after inserting 4. Leave the last value as it is.',
      hint:'Save 4 and shift larger values one spot right.',
      steps:['Save 4. Shift 9 right, then shift 6 right.', 'Stop at 2 because it is smaller than 4. Write 4 immediately after 2.',
        'The sorted part is now [2, 4, 6, 9]. Index 4 still holds 8.']},
    {title:'Sorting: Merge two runs',sortArgs:["merge",[2,7,12],[1,7,10]],prompt:'Merge [2, 7, 12] and [1, 7, 10]. For equal values, take the one from the left run first.',
      answers:[1,2,7,7,10,12],directions:'Write the merged array from smallest to largest.',
      hint:'Compare only the first unmerged value from each run.',
      steps:['Take 1 from the right run, then 2 from the left.', 'Both runs now start with 7. Take the left 7 first, then the right 7.',
        'Take 10 from the right. The right run is empty, so copy the remaining 12.']},
    {title:'Sorting: Quick sort partition',sortArgs:["partition",[8,2,6,4,5]],prompt:'Start with [8, 2, 6, 4, 5]. Use the last value, 5, as the pivot. Scan left to right and swap every value at most 5 into the next slot on the left. Then swap the pivot into the first slot after that group.',
      answers:[2,4,5,8,6],directions:'Write the array after this partition only.',
      hint:'Track the next free position in the group on the left.',
      steps:['Skip 8. Swap 2 into index 0, giving [2, 8, 6, 4, 5].', 'Skip 6. Swap 4 into index 1, giving [2, 4, 6, 8, 5].',
        'Swap the pivot 5 with the value 6 at index 2. The two sides have not been recursively sorted yet.']},
    {title:'Linked lists: Insert at the front',listArgs:["insert",[14,26],9,0],prompt:'Start with HEAD → 14 → 26 → NULL. Insert 9 at the front.',
      answers:[9,14,26],linked:true,hint:'Keep the old first node reachable.',
      steps:['Set 9.next to the current HEAD, which points to 14.', 'Set HEAD to 9. The 26.next link remains NULL.']},
    {title:'Linked lists: Insert at the back',listArgs:["insert",[15,23],31,2],prompt:'Start with HEAD → 15 → 23 → NULL. A tail pointer points to 23. Append 31.',
      answers:[15,23,31],linked:true,hint:'Update the old tail link and the tail pointer.',
      steps:['Set 31.next to NULL.', 'Set 23.next to 31. Update tail to point to 31. HEAD still points to 15.']},
    {title:'Linked lists: Reverse a list',listArgs:["reverse",[5,12,28]],prompt:'Start with HEAD → 5 → 12 → 28 → NULL. Reverse the links in place.',
      answers:[28,12,5],linked:true,hint:'Save the old next pointer before overwriting it.',
      steps:['Save 12, then point 5.next to NULL.', 'Save 28, then point 12.next to 5.',
        'Save the final NULL, then point 28.next to 12. Move HEAD to 28.']},
    {title:'Linked lists: Append in a circular list',listArgs:["circular",[3,6],8,2],prompt:'HEAD points to 3, and the list goes 3 → 6 → 3. Append 8 after 6, keeping the list circular.',
      answers:[3,6,8,3],labels:['Head','Second','Tail','Tail points to'],
      directions:'Write the three node values and the target of the tail link. On paper, draw the last arrow to its target.',
      hint:'The final link should complete the cycle back to the head.',
      steps:['Set 8.next to HEAD, which points to 3.', 'Set 6.next to 8. The new tail is 8, and the last arrow goes from 8 back to 3.']},
    {title:'Huffman: Build a tree',weights:[["A",3],["B",4],["C",5],["D",6]],prompt:'Build a Huffman tree for A = 3, B = 4, C = 5, D = 6. Each time, merge the two lightest nodes. Put the lighter node on the left.',
      answers:[18,7,11,3,4,5,6],labels:['Root','Left child','Right child','Left-left leaf','Left-right leaf','Right-left leaf','Right-right leaf'],
      treeAnswers:true,directions:'Fill each node with its weight. On paper, also label each leaf with its letter.',
      hint:'Put each merged node back into the pool before choosing the next two.',
      steps:['Merge A (3) and B (4) into 7. The pool is now 5, 6, 7.', 'Merge C (5) and D (6) into 11. The pool is now 7 and 11.',
        'Merge 7 and 11 into the root of weight 18. With left = 0 and right = 1, the codes are A = 00, B = 01, C = 10, D = 11.']}
  );

  function heapDrawing(exercise){
    const {name,prompt,heap,insertKey,hint,steps}=exercise;
    const updated=heap.slice();
    if(insertKey===undefined)heapPop(updated);
    else heapPush(updated,insertKey);
    const answers=Array.from({length:treePositions.length},(_,index)=>updated[index]??null);
    return {title:name,prompt,tree:heap,answers,labels:treePositions,treeAnswers:true,hint,steps,
      directions:'Fill the resulting heap. Leave unused positions blank.'};
  }

  function graphDrawing(exercise){
    const {name,prompt,graph,hint,steps,algorithm}=exercise;
    const vertices=['A','B','C','D','E'];
    const adj=Object.fromEntries(vertices.map(vertex=>[vertex,[]]));
    for(const [a,b,weight] of graph.edges){
      adj[a].push([b,weight]);
      adj[b].push([a,weight]);
    }
    for(const neighbors of Object.values(adj))neighbors.sort(([a],[b])=>a.localeCompare(b));
    const base={title:name,prompt,graph,hint,steps};
    if(algorithm==='dijkstra'){
      const {d}=dijkstra({adj});
      return {...base,answers:vertices.map(vertex=>d[vertex]),labels:vertices.map(vertex=>'To '+vertex),
        directions:'Write tentative distances in the work area for each step. Put only the final distances in the boxes.'};
    }
    const answers=algorithm==='bfs'?bfs({adj}):dfs({adj});
    return {...base,answers,labels:vertices.map((_,i)=>'Visit '+(i+1)),
      directions:'Write one vertex letter per box, in visit order.'};
  }

  function graphDescription(graph){
    return 'Undirected graph. '+graph.edges.map(([a,b,weight])=>
      a+' connects to '+b+(weight===undefined?'':' with weight '+weight)+'.').join(' ');
  }

  function drawGraphPrompt(parent,graph){
    const diagram=element('div',parent);
    diagram.className='cs315-tree-prompt cs315-graph-prompt';
    diagram.innerHTML=graphSVG(graph);
    diagram.querySelector('svg').setAttribute('aria-label',graphDescription(graph));
  }

  function treeFromSlots(slots,i=0){
    if(slots[i]==null)return null;
    return {k:slots[i],l:treeFromSlots(slots,2*i+1),r:treeFromSlots(slots,2*i+2)};
  }

  function bstViolation(node,min=-Infinity,max=Infinity){
    if(!node)return null;
    if(node.k<=min||node.k>=max)return node.k;
    return bstViolation(node.l,min,node.k)??bstViolation(node.r,node.k,max);
  }

  const treePositions=['Root','Left child','Right child','Left-left child','Left-right child','Right-left child','Right-right child'];
  const treePositionTags=['Root','L','R','LL','LR','RL','RR'];
  function treeDrawing(exercise){
    const root=treeFromSlots(exercise.tree);
    const base={title:exercise.name,prompt:exercise.prompt,steps:exercise.steps,tree:exercise.tree,hint:exercise.hint};
    if(exercise.traversal){
      const answers=trav(root,exercise.traversal);
      return {...base,answers,labels:answers.map((_,i)=>'Visit '+(i+1)),directions:'Write the keys in visit order.'};
    }
    if(exercise.checkBST){
      const violation=bstViolation(root);
      return {...base,answers:[violation===null?1:0,violation],labels:['Valid (1) or invalid (0)','Key that breaks the rule'],
        directions:'If the tree is valid, leave the second box empty.'};
    }
    const updated=exercise.insertKey===undefined?bstDel(root,exercise.deleteKey):bstIns(root,exercise.insertKey);
    const positions=[updated,updated.l,updated.r,updated.l?.l,updated.l?.r,updated.r?.l,updated.r?.r];
    return {...base,answers:positions.map(node=>node?.k??null),labels:treePositions,treeAnswers:true,
      directions:'Fill the resulting tree. Leave missing children blank.'};
  }

  function drawTreePrompt(parent,slots){
    const root=treeFromSlots(slots);
    const diagram=element('div',parent);diagram.className='cs315-tree-prompt';
    diagram.innerHTML=treeSVG(root);
    diagram.querySelector('svg').setAttribute('aria-label',treeDescription(root));
  }

  function treeDescription(root){
    return 'Root '+root.k+'. '+allNodes(root).map(n=>`${n.k}: left ${n.l?.k??'none'}, right ${n.r?.k??'none'}.`).join(' ');
  }

  function treeAnswerGrid(parent){
    const grid=element('div',parent);grid.className='cs315-tree-answer';
    const lines=element('div',grid);lines.className='cs315-tree-branches';lines.setAttribute('aria-hidden','true');
    lines.innerHTML='<svg viewBox="0 0 8 3" preserveAspectRatio="none"><path d="M4 .5 L2 1.5 L1 2.5 M2 1.5 L3 2.5 M4 .5 L6 1.5 L5 2.5 M6 1.5 L7 2.5"/></svg>';
    return grid;
  }
  function placeTreeCell(cell,index){
    cell.style.gridColumn=[4,2,6,1,3,5,7][index]+" / span 2";
    cell.style.gridRow=index===0?1:index<3?2:3;
  }
  function drawPosition(exercise,index){
    return exercise.labels?.[index]||(exercise.linked?'Node '+(index+1):'['+index+']');
  }

  function drawingSetup(exercise){
    const result=baseDrawing(exercise);
    const labels=result.answers.map((_,i)=>drawPosition(result,i));
    return {...result,walk:()=>window.CS315Walk?.drawing(exercise,labels)};
  }

  function baseDrawing(exercise){
    if(exercise.answers)return exercise;
    if(exercise.tree)return treeDrawing(exercise);
    if(exercise.heap)return heapDrawing(exercise);
    if(exercise.graph)return graphDrawing(exercise);
    const {method,size,keys,homeFactor=1}=exercise;
    if(!method)return {
      title:exercise.name,prompt:exercise.prompt,answers:exercise.order,steps:exercise.steps,linked:true
    };
    const answers=Array(size).fill(null);
    const steps=keys.map(key=>{
      const {s,h,h2}=probeSeq(key,size,method,exercise);
      const trace=[],seen=new Set();
      let placed=false;
      for(const slot of s){
        if(method==='double'&&seen.has(slot)){
          trace.push(`slot ${slot} repeats`);break;
        }
        seen.add(slot);
        if(answers[slot]===null){
          answers[slot]=key;trace.push(`slot ${slot} was empty, place ${key}`);placed=true;break;
        }
        trace.push(`slot ${slot} held ${answers[slot]}`);
      }
      if(!placed)trace.push('no reachable empty slot');
      return `${key} · Home ${h}${method==='double'?', step '+h2:''}: ${trace.join(' → ')}.`;
    });
    return {title:exercise.name,answers,steps,keys,
      prompt:`Size ${size}. H(key) = ${homeFactor===1?'key':`(key * ${homeFactor})`} % ${size}. ${hashProbeRule(method,size,exercise)}. Insert in order: ${keys.join(', ')}.${exercise.stepFactor===undefined?'':' If a probe path repeats without an empty slot, leave that key out.'}`};
  }

  const hashPracticeModes=[
    ['linear','Linear probing'],['quadratic','Quadratic probing'],['double','Double hashing'],
    ['chaining','Chaining'],['deletion','Deletion and search'],['mixed','Mixed']
  ];

  function hashPracticeProblem(mode,starter){
    const size=10;
    const method=mode==='mixed'?pick(hashPracticeModes.slice(0,-1))[0]:mode;
    const title=hashPracticeModes.find(([id])=>id===method)[1];
    const probeMethod=method==='deletion'?'linear':method;
    const make=(keys,homeFactor)=>{
      const formula='H(key) = '+(homeFactor===1?'key':`(key * ${homeFactor})`)+` % ${size}`;
      const prompt=`Insert ${keys.join(' → ')} in order.`;
      if(method==='chaining'){
        const table=Array(size).fill(null),fields=[];
        for(const key of keys){
          const slot=(key*homeFactor)%size;
          table[slot]=table[slot]===null?String(key):table[slot]+' → '+key;
          fields.push({label:`Key ${key} bucket`,answer:slot});
        }
        return {title,prompt:prompt+' Which bucket takes each key?',rules:[formula],fields,table,
          walk:()=>StudyWalk.hashSequenceFrom(keys,size,method,{homeFactor}).steps};
      }
      const options={method:probeMethod,size,keys,homeFactor,stepFactor:method==='double'?3:undefined};
      const rules=[formula,hashProbeRule(probeMethod,size,options)];
      const {answers:table}=drawingSetup(options);
      const slots=keys.map(key=>table.indexOf(key));
      if(slots.includes(-1))return null;
      if(method==='deletion'){
        const [,removed,target]=keys,deletedSlot=slots[1],targetSlot=slots[2];
        table[deletedSlot]='DEL';
        const probes=probeSeq(target,size,'linear',options).s;
        const path=probes.slice(0,probes.indexOf(targetSlot)+1);
        return {title,prompt:`${prompt} Delete ${removed}, then search for ${target}.`,rules,table,
          walk:()=>StudyWalk.hashSequenceFrom(keys,size,probeMethod,options,removed,target).steps,
          fields:[{label:`Slot where ${target} is found`,answer:targetSlot},
            {label:'Slots checked',answer:path.length,min:1,max:size}]};
      }
      return {title,prompt:prompt+' Where does each key land?',rules,
        fields:keys.map((key,index)=>({label:`Key ${key} slot`,answer:slots[index]})),table,
        walk:()=>StudyWalk.hashSequenceFrom(keys,size,probeMethod,options).steps};
    };
    if(starter)return make([2,12],1);
    for(let attempt=0;attempt<60;attempt++){
      const base=1+rnd(9),count=method==='deletion'?3:2+rnd(2);
      const keys=Array.from({length:count},(_,i)=>base+size*i);
      if(method!=='deletion'&&Math.random()<0.35){
        const other=1+rnd(9);
        if(other!==base)keys.splice(1,0,other);
      }
      const problem=make(keys,method==='double'?1:1+rnd(3));
      if(problem)return problem;
    }
    return make([2,12,22],1);
  }

  function hashPractice(){
    shell();
    const card=element('div',view);card.className='card cs315-hash';
    button(card,'Back to practice',homeLab).className='hash-back';
    const header=element('div',card);header.className='hash-header';
    const intro=element('div',header);
    element('h2',intro,'Hash table practice');
    element('p',intro,'Trace the size-10 table, then check your answers.').className='muted';
    const score=element('p',header);score.className='hash-score';score.setAttribute('role','status');
    const tally=element('strong',score);
    element('span',score,' all correct this visit');
    const modes=element('div',card);modes.className='hash-modes';
    modes.setAttribute('role','group');modes.setAttribute('aria-label','Hash practice mode');
    let mode='double',correct=0,checked=0;
    const rounds={};
    const controls=hashPracticeModes.map(([id,label])=>button(modes,label,()=>{mode=id;render();}));
    const exercise=element('section',card);exercise.className='hash-exercise';
    exercise.setAttribute('aria-labelledby','hashPracticeTitle');
    const exerciseHeader=element('div',exercise);exerciseHeader.className='hash-exercise-header';
    const title=element('h3',exerciseHeader);title.id='hashPracticeTitle';
    const navigation=element('div',exerciseHeader);navigation.className='row';
    const previous=button(navigation,'Previous problem',()=>move(-1));
    const next=button(navigation,'New problem',()=>move(1));next.className='hash-new';
    function move(delta){
      rounds[mode].index+=delta;
      render(false,true);
    }
    const area=element('div',exercise);
    function render(starter=false,focus=false){
      controls.forEach((control,i)=>control.setAttribute('aria-pressed',String(hashPracticeModes[i][0]===mode)));
      tally.textContent=`${correct} of ${checked}`;
      area.replaceChildren();
      const round=rounds[mode]??={index:0,items:[]};
      const item=round.items[round.index]??={problem:hashPracticeProblem(mode,starter),values:[]};
      const {problem}=item;
      previous.disabled=round.index===0;
      next.disabled=!item.review;
      title.textContent=problem.title;
      element('p',area,problem.prompt).className='hash-task';
      const rules=element('div',area);rules.className='hash-rules';
      rules.setAttribute('role','group');rules.setAttribute('aria-label','Hash formulas');
      problem.rules.forEach(rule=>element('code',rules,rule));
      const diagram=element('div',area);diagram.className='viz hash-board';
      diagram.innerHTML=htViz(Array(10).fill(null));
      diagram.querySelector('table').setAttribute('aria-label','Empty hash table slots 0 to 9');
      const form=element('form',area);form.className='hash-response';
      const grid=element('div',form);grid.className='hash-fields';
      const inputs=problem.fields.map(({label},i)=>{
        const input=element('input',element('label',grid,label));
        input.inputMode='numeric';input.autocomplete='off';
        input.value=item.values[i]??'';
        input.oninput=()=>{item.values[i]=input.value;input.removeAttribute('aria-invalid');};
        return input;
      });
      const check=element('button',form,'Check');check.type='submit';
      check.className='primary';
      const unknown=button(form,"🤷 I don't know",()=>{
        if(item.review)return;
        const answer=problem.fields.map(({label,answer})=>label+': '+answer).join('. ');
        markQuestionForReview('hash','hashPractice|'+problem.title+'|'+answer,problem.prompt,answer,problem.rules.join(' '));
        item.values=inputs.map(input=>input.value);
        item.review={unknown:true};
        checked++;window.playReviewChime?.();render();
      });
      const feedback=element('p',area);feedback.className='hash-feedback';feedback.setAttribute('role','status');
      form.onsubmit=event=>{
        event.preventDefault();
        if(check.disabled)return;
        const values=inputs.map(input=>input.value.trim());
        const invalid=problem.fields.findIndex(({min=0,max=9},i)=>
          !/^\d+$/.test(values[i])||Number(values[i])<min||Number(values[i])>max);
        if(invalid!==-1){
          const {label,min=0,max=9}=problem.fields[invalid];
          inputs[invalid].setAttribute('aria-invalid','true');inputs[invalid].focus();
          feedback.classList.add('bad');
          feedback.textContent=`${label}: enter a number from ${min} to ${max}.`;
          return;
        }
        const allRight=problem.fields.every(({answer},i)=>Number(values[i])===answer);
        item.values=values;item.review={allRight};
        checked++;if(allRight){correct++;window.playCorrectChime?.();}
        render();
      };
      if(item.review){
        const {unknown:skipped,allRight}=item.review;
        const results=problem.fields.map(({label,answer})=>label+': '+answer);
        inputs.forEach((input,i)=>{
          const right=Number(input.value)===problem.fields[i].answer&&input.value.trim()!=='';
          input.setAttribute('aria-invalid',String(!skipped&&!right));input.readOnly=true;
        });
        check.disabled=true;unknown.disabled=true;
        feedback.className='hash-feedback '+(allRight?'answer-correct':'bad');
        feedback.textContent=(allRight?'All correct. ':skipped?"I don't know. Answers: ":'Not quite. Answers: ')+results.join('. ');
        diagram.innerHTML=htViz(problem.table);
        diagram.querySelector('table').setAttribute('aria-label','Solved hash table slots 0 to 9');
        const worked=element('section',area);worked.className='hash-worked';
        StudyWalk.readExplanation(worked,results.join('. '),problem.rules.join(' '));
        StudyWalk.offer(worked,()=>[
          ...problem.walk(),
          step(StudyWalk.hashPicture(problem.table),problem.fields.map(({label,answer})=>esc(label)+': '+answer).join(' · '))
        ],()=>move(1));
      }
      if(focus)inputs[0].focus();
    }
    render(true);
  }

  function drawIt(){
    shell();
    const card=element('div',view);card.className='card cs315-draw';
    button(card,'Back to practice',homeLab);
    element('h2',card,'Draw it');
    const picker=element('select',element('label',card,'Exercise'));
    drawExercises.forEach((exercise,index)=>{element('option',picker,exercise.name||exercise.title).value=String(index);});
    const area=element('div',card);
    const worksheet=element('section',view);worksheet.className='cs315-worksheet';
    picker.onchange=()=>renderDrawing(drawingSetup(drawExercises[Number(picker.value)]),area,worksheet);
    picker.onchange();
  }

  function drawBoxCorrect(raw,expected){
    const value=String(raw).trim();
    if(typeof expected==='string')return value.toUpperCase()===expected;
    return expected===null?value==='':/^\d+$/.test(value)&&Number(value)===expected;
  }
  function drawFields(exercise,area,values=[],onChange=()=>{},locked=false){
    if(exercise.tree)drawTreePrompt(area,exercise.tree);
    if(exercise.graph)drawGraphPrompt(area,exercise.graph);
    element('p',area,exercise.directions||(exercise.linked?'Fill in the node values in arrow order.':
      'Type keys into the boxes, or tap a key and then a box. Leave unused boxes blank.'));
    let selected=null;
    if(exercise.keys){
      const keys=element('div',area);keys.className='row';
      keys.setAttribute('role','group');keys.setAttribute('aria-label','Keys to place');
      const buttons=exercise.keys.map(key=>{
        const keyButton=button(keys,String(key),()=>{
          selected=selected===key?null:key;
          buttons.forEach((item,i)=>item.setAttribute('aria-pressed',String(exercise.keys[i]===selected)));
        });
        keyButton.setAttribute('aria-pressed','false');keyButton.disabled=locked;
        return keyButton;
      });
    }
    const grid=exercise.treeAnswers?treeAnswerGrid(area):element('div',area);
    if(!exercise.treeAnswers)grid.className='cs315-draw-grid';
    if(exercise.linked)element('span',grid,'HEAD →');
    const fields=exercise.answers.map((answer,index)=>{
      const cell=element('div',grid);cell.className='cs315-draw-cell';
      const position=drawPosition(exercise,index);
      if(exercise.treeAnswers)placeTreeCell(cell,index);
      const label=element('label',cell,exercise.treeAnswers?treePositionTags[index]:position);
      const field=element('input',label);field.inputMode=typeof answer==='string'?'text':'numeric';field.autocomplete='off';
      if(exercise.treeAnswers)field.setAttribute('aria-label',position);
      field.value=values[index]||'';field.disabled=locked;
      const verdict=element('span',cell);verdict.id='cs315-draw-verdict-'+index;
      field.setAttribute('aria-describedby',verdict.id);
      if(exercise.linked)element('span',grid,'→');
      return {field,verdict};
    });
    if(exercise.linked)element('span',grid,'NULL');
    fields.forEach(({field,verdict})=>{
      field.oninput=()=>{
        field.removeAttribute('aria-invalid');verdict.textContent='';
        onChange(fields.map(({field:box})=>box.value));
      };
      field.onclick=()=>{
        if(selected!==null){field.value=String(selected);field.oninput();}
      };
    });
    return fields;
  }
  function drawWorksheet(exercise,worksheet){
    worksheet.replaceChildren();
    element('h2',worksheet,exercise.title);
    element('p',worksheet,exercise.prompt);
    if(exercise.tree)drawTreePrompt(worksheet,exercise.tree);
    if(exercise.graph)drawGraphPrompt(worksheet,exercise.graph);
    element('p',worksheet,exercise.directions||(exercise.linked?'Write the node values and draw the arrows, including HEAD and NULL.':'Fill the boxes and write the probe sequence for each key.'));
    const blanks=exercise.treeAnswers?treeAnswerGrid(worksheet):element("div",worksheet);
    if(!exercise.treeAnswers)blanks.className='cs315-worksheet-grid';
    blanks.style.setProperty('--worksheet-columns',String(exercise.answers.length));
    exercise.answers.forEach((_,index)=>{
      const box=element('div',blanks);
      if(exercise.treeAnswers)placeTreeCell(box,index);
      if(!exercise.linked)element('span',box,exercise.treeAnswers?treePositionTags[index]:drawPosition(exercise,index));
      element('div',box).className='cs315-worksheet-box';
    });
    element('div',worksheet).className='cs315-worksheet-work';
  }
  function renderDrawing(exercise,area,worksheet){
    area.replaceChildren();
    element('p',area,exercise.prompt);
    const fields=drawFields(exercise,area,[],()=>{
      result.textContent='';result.className='';wasCorrect=false;
    });
    const actions=element('div',area);actions.className='row';
    button(actions,'Check',()=>{
      let correct=0;
      fields.forEach(({field,verdict},index)=>{
        const ok=drawBoxCorrect(field.value,exercise.answers[index]);
        field.setAttribute('aria-invalid',String(!ok));
        verdict.textContent=ok?'Correct':'Check';
        verdict.className=ok?'good':'bad';
        if(ok)correct++;
      });
      result.textContent=correct+' / '+fields.length+' boxes correct.';
      result.className=correct===fields.length?'answer-correct':'';
      solution.hidden=false;
      if(correct===fields.length&&!wasCorrect)window.playCorrectChime?.();
      wasCorrect=correct===fields.length;
    });
    button(actions,'Print worksheet',()=>window.print());
    const result=element('p',area);result.setAttribute('role','status');
    const solution=element('div',area);solution.hidden=true;
    element('h3',solution,'Worked answer');
    StudyWalk.offer(solution,()=>exercise.walk()?.steps||StudyWalk.explanation({prompt:exercise.prompt,answer:exercise.answers.join(', '),instructions:exercise.steps}));
    const order=element('ol',solution);
    exercise.steps.forEach(text=>element('li',order,text));
    let wasCorrect=false;
    drawWorksheet(exercise,worksheet);
  }


  const assessmentNames={paperExam:'Exam mode',speed:'Kahoot-style speed round',retry:'Review again',avl:'AVL rotation practice',shortFacts:'Short facts',remaining:'Remaining topics'};
  const avlMulti=[
    {"kind":"multi","title":"AVL trees","prompt":"Select all left and right height pairs that are balanced at this node.","options":["Left 3, right 2","Left 2, right 2","Left 1, right 3","Left 0, right 0"],"correct":[0,1,3],"hint":"Check whether the absolute height difference is at most 1.","why":"The differences for the selected pairs are 1, 0, and 0. The pair 1 and 3 has difference 2."},
    {"kind":"multi","title":"AVL trees","prompt":"After insertion, which cases use just one rotation at the first unbalanced node? Select all that apply.","options":["Left-Left","Left-Right","Right-Right","Right-Left"],"correct":[0,2],"hint":"Which paths keep going in the same direction?","why":"Left-Left and Right-Right are straight paths. Left-Right and Right-Left each need a child rotation first."},
    {"kind":"multi","title":"AVL trees","prompt":"Select all correct first steps for a double rotation.","options":["For Left-Right, rotate left at the left child","For Right-Left, rotate right at the right child","For Left-Right, rotate right at the left child","For Right-Left, rotate left at the unbalanced parent first"],"correct":[0,1],"hint":"Straighten the heavy child before rotating the parent.","why":"Left-Right straightens with a left rotation at the left child. Right-Left mirrors it with a right rotation at the right child."},
    {"kind":"multi","title":"AVL trees","prompt":"Select all statements that are true about AVL search and rotations.","options":["A search follows one path using BST comparisons","A rotation preserves the inorder order of the keys","Every search rotates the tree","The worst-case search cost is logarithmic"],"correct":[0,1,3],"hint":"Separate the work of finding a key from the work of repairing balance after an update.","why":"A search follows one logarithmic-height path. Rotations preserve BST order and are used to repair balance after updates, not lookups."}
  ];
  const npMulti=[
    {kind:'multi',title:'P vs. NP',prompt:'Which decision problems are in NP? Select all that apply.',
      options:['Does this Boolean formula have a satisfying assignment?',
        'Does this graph have a path from S to T?',
        'Does this Turing machine halt on the given input?',
        'Does this undirected graph have a cycle through every vertex exactly once?'],
      correct:[0,1,3],hint:'Think of what you could check quickly for a yes instance. Problems in P also belong to NP.',
      why:'Check a proposed assignment, find a path using BFS, or verify a proposed cycle. The halting problem is undecidable.'},
    {kind:'multi',title:'P vs. NP',prompt:'Which yes-or-no problems have an efficiently checkable certificate? Select all that apply.',
      options:['Is there a subset of these integers that sums to the target?',
        'Does this Turing machine run forever on the given input?',
        'Can this graph be colored with three colors so adjacent vertices differ?',
        'Does this weighted graph have a tour visiting every vertex once and returning to the start with cost at most K?'],
      correct:[0,2,3],hint:'Try writing down a subset, a coloring, or a tour that can be checked.',
      why:'A subset, a coloring, and a tour each prove a yes answer when they pass their checks. Deciding whether an arbitrary machine runs forever is undecidable.'}
  ];
  const speedQuestions=[
    {kind:'multi',title:'Linked lists',prompt:'To insert a new node just after prev, which pointer updates are needed? Select all that apply.',
      options:['newNode->next = prev->next','prev->next = newNode','head = newNode','prev = NULL'],correct:[0,1],
      hint:'Keep the old successor reachable before changing prev.',why:'The new node first keeps the old next link. Then prev links to the new node.'},
    {kind:'multi',title:'Hash tables',prompt:'With open addressing, which events make a search stop? Select all that apply.',
      options:['The key matches','The slot has never been used','The slot is marked DELETED','The probe limit is reached'],correct:[0,1,3],
      hint:'An empty slot and a deleted slot have different meanings.',why:'A hit is FOUND. A never-used slot or hitting the limit without a match means NOT FOUND.'},
    {kind:'tf',title:'Stacks and queues',prompt:'A queue removes the oldest item still in the queue.',options:['True','False'],correct:[0],
      hint:'Think about who leaves first in a line.',why:'A queue uses FIFO. The first item added is the first item removed.'},
    {kind:'tf',title:'Trees',prompt:'An inorder traversal of a BST with distinct keys visits them in descending order.',options:['True','False'],correct:[1],
      hint:'Inorder goes left, node, right.',why:'Smaller keys are on the left, so inorder visits the keys in ascending order.'}
  ];
  const topicHints={
    'Big O':'Count how many times the main operation runs as n grows.',
    'Linked lists':'Draw the nodes and label the pointers before changing a link.',
    'Stacks and queues':'Write which end receives new items and which end removes them.',
    'Recursion':'Find the base case and trace a small call one frame at a time.',
    'Sorting':'Trace one pass and record the items that are already in place.',
    'Hash tables':'Write the home slot and the probe or bucket rule.',
    'Trees':'Label the root and follow the rule one subtree at a time.',
    'BST':'Compare to the current node before choosing a subtree.',
    'Heaps':'Check the parent-child rule and the shape of the tree.',
    'Huffman':'Write the weights in order and identify the two smallest.',
    'Graph traversal':'Track the next vertex to visit and the vertices already seen.',
    'Minimum spanning trees':'Check which edges connect different parts of the tree.',
    'Shortest paths':'Write the current distance before comparing a new route.',
    'A*':'Separate the cost so far from the estimate to the goal.',
    'AVL trees':'Compare subtree heights from the changed node back to the root.',
    'Skip lists':'Follow the search from the highest level downward.',
    'B-trees':'Compare the key to the separators in the current node.',
    'B+ trees':'Trace the search path until you reach a leaf.',
    'P vs. NP':'Distinguish finding a solution from checking a proposed solution.'
  };

  function assessmentQuestion(ref){
    if(ref.kind==='draw'){
      const exercise=drawingSetup(drawExercises[ref.id]);
      const hint=exercise.hint||(exercise.linked?'Find the predecessor and write where its next pointer should go.':
        'For each key, begin at i = 0 and write down every slot you try.');
      return {...exercise,kind:'draw',hint};
    }
    if(ref.kind==='avlMulti')return avlMulti[ref.id];
    if(ref.kind==='npMulti')return npMulti[ref.id];
    if(ref.kind!=='mc')return speedQuestions[ref.id];
    const [title,prompt,answer,wrong,why,more=[],,code,hint,tree]=rows[ref.id];
    const options=[answer,wrong,...more];
    const order=ref.order||options.map((_,i)=>i);
    return {kind:'mc',title,prompt,code,tree,hint:hint||topicHints[title]||'Draw or trace a small example.',why,
      options:order.map(i=>options[i]),correct:[order.indexOf(0)]};
  }

  function assessmentChoices(ids){
    return ids.map(id=>({kind:'mc',id,order:shuffled(Array.from({length:2+(rows[id][5]?.length||0)},(_,i)=>i))}));
  }

  function avlPractice(){
    const saved=state().assessments?.avl;
    if(saved){renderAssessment(saved);return;}
    startAssessment('avl',assessmentChoices(avlIds).concat(avlMulti.map((_,id)=>({kind:'avlMulti',id}))));
  }

  function shortFactsPractice(){
    const saved=state().assessments?.shortFacts;
    if(saved){renderAssessment(saved);return;}
    startAssessment('shortFacts',assessmentChoices(shortFactIds).concat(npMulti.map((_,id)=>({kind:'npMulti',id}))));
  }

  function remainingPractice(){
    const saved=state().assessments?.remaining;
    if(saved){renderAssessment(saved);return;}
    startAssessment('remaining',assessmentChoices(remainingIds));
  }

  function assessmentSetup(mode){
    const saved=state().assessments?.[mode];
    if(saved){renderAssessment(saved);return;}
    shell();
    const card=element('div',view);card.className='card';
    button(card,'Back to practice',homeLab);
    element('h2',card,assessmentNames[mode]);
    const isExam=mode==='paperExam';
    element('p',card,isExam?'25 questions. Multiple choice and Draw it. Hints and explanations appear after you finish.':
      '8 questions in 3 minutes. Multiple choice, select all, True or False, and Draw it.');
    let timed,minutes;
    if(isExam){
      const label=element('label',card);
      timed=element('input',label);timed.type='checkbox';
      label.append(' Use a timer');
      minutes=element('input',element('label',card,' Minutes '));
      minutes.type='number';minutes.min='1';minutes.max='180';minutes.value='120';minutes.disabled=true;
      timed.onchange=()=>{minutes.disabled=!timed.checked;};
    }
    button(card,isExam?'Start exam':'Start speed round',()=>{
      const drawings=drawExercises.map((_,id)=>({kind:'draw',id}));
      const items=isExam?assessmentChoices(cumulativeIds(20)).concat(shuffled(drawings).slice(0,5)):
        assessmentChoices(shuffled(finalIds).slice(0,3))
          .concat(speedQuestions.map(({kind},id)=>({kind,id})),shuffled(drawings).slice(0,1));
      const duration=isExam?(timed.checked?Math.min(180,Math.max(1,Number(minutes.value)||120)):0):3;
      startAssessment(mode,shuffled(items),duration);
    });
  }

  function startAssessment(mode,items,minutes=0){
    const p=state();
    const session={mode,items,index:0,answers:{},checked:false,end:minutes?Date.now()+minutes*60000:null};
    (p.assessments??={})[mode]=session;
    save();renderAssessment(session);
  }

  function expired(session){return session.end!==null&&Date.now()>=session.end;}
  function assessmentCorrect(question,answer){
    if(!answer)return false;
    if(question.kind==='draw')return question.answers.every((expected,i)=>drawBoxCorrect(answer[i]||'',expected));
    return answer.length===question.correct.length&&question.correct.every(i=>answer.includes(i));
  }

  function renderAssessment(session){
    if(expired(session)){finishAssessment(session);return;}
    const question=assessmentQuestion(session.items[session.index]);
    const checkedItems=session.checkedItems??=(session.checked?{[session.index]:true}:{});
    const checked=!!checkedItems[session.index];
    shell();
    const card=element('div',view);card.className='card cs315-draw';
    button(card,'Back to practice',homeLab);
    element('h2',card,assessmentNames[session.mode]);
    element('p',card,`Question ${session.index+1} / ${session.items.length} · ${question.title}`);
    if(session.end!==null){
      const clock=element('p',card);clock.setAttribute('role','timer');
      const tick=()=>{
        if(!card.isConnected){clearInterval(interval);return;}
        const seconds=Math.max(0,Math.ceil((session.end-Date.now())/1000));
        clock.textContent=`Time left: ${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
        if(expired(session)){clearInterval(interval);finishAssessment(session);}
      };
      const interval=setInterval(tick,250);tick();
      if(!card.isConnected)return;
    }
    element('h3',card,question.prompt);
    if(question.kind!=='draw'&&question.tree)drawTreePrompt(card,question.tree);
    questionCode(card,question.code);
    const guided=['avl','shortFacts','remaining'].includes(session.mode);
    if(guided&&!checked){
      const hint=element('details',card);
      element('summary',hint,'Show hint');
      element('p',hint,question.hint);
    }
    const answer=session.answers[session.index];
    const saveAnswer=value=>{
      if(expired(session)){finishAssessment(session);return;}
      session.answers[session.index]=value;save();
    };
    if(question.kind==='draw'){
      drawFields(question,card,answer,saveAnswer,checked);
      const worksheet=element('section',view);worksheet.className='cs315-worksheet';
      drawWorksheet(question,worksheet);
      button(card,'Print worksheet',()=>window.print());
    }else{
      const choices=element('div',card);choices.className='cs315-assessment-options';
      const inputs=question.options.map((option,i)=>{
        const label=element('label',choices);
        const input=element('input',label);input.type=question.kind==='multi'?'checkbox':'radio';
        input.name='assessment-answer';input.checked=answer?.includes(i)||false;input.disabled=checked;
        label.append(' '+option);return input;
      });
      inputs.forEach(input=>{input.onchange=()=>saveAnswer(inputs.flatMap((choice,i)=>choice.checked?[i]:[]));});
    }
    window.studyUpgrades?.addReadAloud?.(card,()=>[question.prompt,question.tree?treeDescription(treeFromSlots(question.tree)):question.graph?graphDescription(question.graph):'',...(question.options||[])].filter(Boolean).join('. '),'Read question');
    const actions=element('div',card);actions.className='row';
    button(actions,'Previous',()=>{session.index--;save();renderAssessment(session);}).disabled=session.index===0;
    if(session.mode!=='paperExam'){
      const check=button(actions,'Check answer',()=>{
        if(expired(session)){finishAssessment(session);return;}
        const correct=assessmentCorrect(question,session.answers[session.index]);
        checkedItems[session.index]=true;save();renderAssessment(session);
        if(correct)window.playCorrectChime?.();
      });
      check.disabled=checked;
      if(guided&&!checked)button(actions,"🤷 I don't know",()=>{
        if(expired(session)){finishAssessment(session);return;}
        session.answers[session.index]=null;
        (session.unknown??={})[session.index]=true;checkedItems[session.index]=true;
        save();renderAssessment(session);window.playReviewChime?.();
      });
      if(checked){
        const ok=assessmentCorrect(question,answer),unknown=session.unknown?.[session.index];
        const status=element('p',card,ok?'Correct.':unknown?"I don't know.":'Review again after the round.');
        status.setAttribute('role','status');status.className=ok?'answer-correct':'';
        if(guided){
          const solution=question.kind==='draw'?question.answers.join('; '):question.correct.map(i=>question.options[i]).join('; ');
          if(!ok)element('p',card,'Answer: '+solution);
          element('p',card,question.why);
          window.StudyWalk?.readExplanation(card,solution,question.why);
          const ref=session.items[session.index];
          if(!ok&&ref.kind==='mc')offerLabWalk(card,ref.id);
        }
      }
    }
    const last=session.index===session.items.length-1;
    const next=button(actions,last?'Finish':'Next',()=>{
      if(last||expired(session)){finishAssessment(session);return;}
      session.index++;save();renderAssessment(session);
    });
    next.disabled=guided&&!checked;
  }

  function assessmentKey(ref){return ref.kind+'|'+ref.id;}
  function finishAssessment(session){
    const p=state();
    if(p.assessments?.[session.mode]!==session)return;
    const queue=p.reviewAgain??={};
    const review=session.items.map((ref,index)=>{
      const answer=session.answers[index]??null;
      const correct=assessmentCorrect(assessmentQuestion(ref),answer);
      const key=assessmentKey(ref),entry={ref,answer,correct};
      if(correct)delete queue[key];else queue[key]=entry;
      return entry;
    });
    const score=review.filter(entry=>entry.correct).length;
    const attempt={assessment:true,mode:session.mode,score,total:review.length,at:Date.now(),review,timedOut:expired(session)};
    p.assessments[session.mode]=null;
    p.attempts.push(attempt);save();assessmentResults(attempt);
  }

  function renderAssessmentReview(parent,entry){
    const q=assessmentQuestion(entry.ref);
    const detail=element('details',parent);detail.open=!entry.correct;
    const summary=element('summary',detail,(entry.correct?'Correct: ':'Review: ')+q.prompt);
    if(entry.correct)summary.className='answer-correct';
    if(q.tree)drawTreePrompt(detail,q.tree);
    if(q.graph)drawGraphPrompt(detail,q.graph);
    questionCode(detail,q.code);
    const format=values=>q.kind==='draw'?values.map((value,i)=>`${drawPosition(q,i)}: ${value??'blank'}`).join(', '):
      values.map(i=>q.options[i]).join(', ');
    const yours=q.kind==='draw'&&entry.answer?Array.from({length:q.answers.length},(_,i)=>entry.answer[i]||null):entry.answer;
    element('p',detail,'Your answer: '+(format(yours||[])||'Skipped'));
    element('p',detail,'Correct answer: '+format(q.kind==='draw'?q.answers:q.correct));
    element('p',detail,'Hint: '+q.hint);
    if(q.steps){
      const steps=element('ol',detail);q.steps.forEach(text=>element('li',steps,text));
    }else element('p',detail,q.why);
    if(!entry.correct){
      if(entry.ref.kind==='mc')offerLabWalk(detail,entry.ref.id);
      else if(q.walk?.())window.StudyWalk?.offer(detail,()=>q.walk().steps);
    }
    window.studyUpgrades?.addReadAloud?.(detail,()=>[q.prompt,'Your answer: '+(format(yours||[])||'Skipped'),
      'Correct answer: '+format(q.kind==='draw'?q.answers:q.correct),'Hint: '+q.hint,...(q.steps||[q.why])].join('. '),
    'Read review',{groupLabel:'Assessment review playback'});
  }

  function assessmentResults(attempt,fromHistory=false){
    shell();
    const card=element('div',view);card.className='card';
    element('h2',card,`Score: ${Math.round(attempt.score*100/attempt.total)} / 100`);
    element('p',card,`${attempt.score} / ${attempt.total} correct.${attempt.timedOut?' Time ran out.':''}`);
    button(card,fromHistory?'Back to completed attempts':'Back to practice',fromHistory?attemptHistory:homeLab);
    button(card,'Review again',reviewAgain);
    attempt.review.forEach(entry=>renderAssessmentReview(card,entry));
  }

  function reviewAgain(){
    shell();
    const p=state(),entries=Object.values(p.reviewAgain||{}),card=element('div',view);card.className='card';
    button(card,'Back to practice',homeLab);
    element('h2',card,'Review again');
    if(!entries.length){element('p',card,'No questions to review.');return;}
    const saved=p.assessments?.retry;
    button(card,saved?'Resume retry':'Retry missed questions',()=>saved?renderAssessment(saved):
      startAssessment('retry',entries.map(entry=>entry.ref)));
    entries.forEach(entry=>renderAssessmentReview(card,entry));
  }
  function codingHome() {
    shell();const card=element('div',view);card.className='card';button(card,'Back to practice',homeLab);
    element('h2',card,'Write C code');
    element('p',card,'Read the rule, write a small C function, then compare with the reference and check edge cases. Drafts save as you type. This page does not compile or grade C.');
    const select=element('select',card);select.setAttribute('aria-label','Coding exercise');
    snippets.forEach(x=>{element('option',select,x[1]).value=x[0];});select.value=snippets[0][0];
    const area=element('div',card);select.onchange=()=>renderCode(select.value,area);renderCode(select.value,area);
  }
  function renderCode(id,area) {
    const x=snippets.find(a=>a[0]===id);if(!x)return;
    window.studyUpgrades?.stop();
    area.replaceChildren();
    element('h3',area,x[1]);element('p',area,x[3]);element('p',area,x[2]);
    window.studyUpgrades?.addReadAloud?.(area,()=>[x[1],x[3],x[2]].join(' '),'Read coding prompt');
    const label=element('label',area,'Your C code');const input=element('textarea',label);
    input.style.cssText='display:block;width:100%;min-height:210px;font-family:monospace';
    input.value=state().drafts[id]||'';input.oninput=()=>{state().drafts[id]=input.value;save();};
    const detail=element('details',area);element('summary',detail,'Show reference solution (self review)');
    const pre=element('pre',detail);pre.style.cssText='white-space:pre-wrap;overflow:auto';element('code',pre,x[4]);
    element('p',detail,'Reference assumes the Node struct has the named fields. Check the listed edge cases yourself.');
  }
  window.cs315Lab={home:homeLab,cheatSheet:cheatSheetPage};
  const originalNav=drawNav;
  drawNav=function(){originalNav();if(CC==='cs315'&&screen!=='menu')button(nav,'🧪 CPSC 315 exam practice',homeLab);};
  if(CC==='cs315')drawNav();
}
installCs315ExamLab();
