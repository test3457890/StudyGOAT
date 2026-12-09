# CS 315 question walkthrough inventory

Baseline: main at `6dccabb`, the PR #93 rollout. This list covers built-in Data Structures and Analysis of Algorithms prompts. Student-created questions and other courses are outside this inventory.

- Attached means the topic question carries a question-specific trace through `StudyWalk.attach`.
- Visual means a lab exercise builds its trace directly from its exercise data.
- Text means the walkthrough uses the existing explanation fallback when offered.
- Dedicated activity means the mode has its own answer or reference solution and does not call `StudyWalk`.

Lab row IDs are the zero-based indices used by the application. Topic IDs use the source ID when supplied or the topic and one-based bank position. A prompt registered in both surfaces appears in both tables.

## Topic generators

Wrappers that draw from a fixed bank are included with the fixed questions below. Practice, mixed quizzes and tests reuse the same generators.


| Generator | Baseline | Current |
| --- | --- | --- |
| genLLInsert | Attached | Attached |
| genLLDelete | Attached | Attached |
| genHashDeletion | Attached | Attached |
| genHash | Attached | Attached |
| genHeapBuild | Attached | Attached |
| genHeapPop | Attached | Attached |
| genHeapValid | Attached | Attached |
| genSets | Text | Attached |
| genGraph | Text | Attached |
| genAVLCase | Text | Attached |
| genAVLSeq | Text | Attached |
| genBF | Text | Attached |
| genHB | Text | Attached |
| genDel | Attached | Attached |
| genSkip | Text | Attached |
| genBTree | Text | Attached |
| genIns | Attached | Attached |
| genBub | Attached | Attached |
| genPart | Attached | Attached |
| genLoopBigO | Text | Attached |
| genSimplify | Text | Attached |
| genLog | Text | Attached |
| genGrowth | Text | Attached |
| genLines | Attached | Attached |
| genPrintLoop | Attached | Attached |
| genStackOps | Attached | Attached |
| genPostfix | Text | Attached |
| genTags | Text | Attached |
| genCircQ | Attached | Attached |
| genPerm | Text | Attached |
| genPtr | Text | Attached |
| genFact | Text | Attached |
| genS | Text | Attached |
| genRecTrace | Text | Attached |
| genChain | Attached | Attached |
| genCompares | Attached | Attached |
| genTrav | Attached | Attached |
| genTerms | Text | Attached |
| genFullBT | Text | Attached |
| genExprTree | Text | Attached |
| genStackCode | Attached | Attached |
| genQueueMod | Text | Attached |
| genHashFunctions | Attached | Attached |


CS 315 Study Suite uses the seeded tree traversal, graph traversal and insertion-stage generators in `courses/algorithm-generators.js`. These are dedicated activities with their own feedback.


## Topic fixed questions (259)


| ID | Topic | Prompt | Answer | Walkthrough |
| --- | --- | --- | --- | --- |
| ll:1 | ll | You want to delete node cur, and prev points to it. Which line runs first? | prev-&gt;next = cur-&gt;next; | Text |
| ll:2 | ll | What does the last node's next pointer hold in a singly linked list? | NULL | Text |
| ll:3 | ll | What is the Big O to insert at the head of a singly linked list? | O(1) | Text |
| ll:4 | ll | What is the Big O to find a value in an unsorted linked list? | O(n) | Text |
| ll:5 | ll | What should your C code check right after calling malloc? | That it did not return NULL | Text |
| ll:6 | ll | Inserting into a sorted list, which two lines link newNode in after prev? | newNode-&gt;next = prev-&gt;next; prev-&gt;next = newNode; | Text |
| ll:7 | ll | What does &num give you? | The memory address of num | Text |
| ll:8 | ll | If int* ptr = &num; what is *ptr? | The value stored in num | Text |
| ll:9 | ll | Why does void add(Student* head) fail to update the list in main? | head is a copy, so changing it does not change main's pointer | Text |
| ll:10 | ll | Adding every new node to the front of a linked list makes it behave like a: | Stack | Text |
| ll:11 | ll | One advantage of a doubly linked (bi-directional) list? | You can move backward, e.g. print in reverse easily | Text |
| ll:12 | ll | What is a circular linked list? | The last node points back to the first instead of NULL | Text |
| ll:13 | ll | Course AI policy: if you used AI on an assignment, you must: | Cite it, and be ready for a verbal defense | Text |
| ll-final-practice-1 | ll | A singly linked list contains A → B → C. You have a pointer to A. Which assignments insert X after A and keep the rest of the list? | Set X.next = A.next, then A.next = X | Text |
| ll-final-practice-2 | ll | You know the node to remove from a singly linked list, but have only the head and no predecessor pointer. What is the worst-case time for an ordinary unlink? | Θ(n) | Text |
| ll-applied-practice-1 | ll | A points to B and B points to C. Variable p points to A. After this code, what list is reachable from p? | A → C | Text |
| ll-applied-practice-2 | ll | A singly linked list tracks both head and tail. After removing its only node, what must they point to? | Both to NULL | Text |
| ll-applied-practice-3 | ll | To reverse A → B → C in place, you are at B and have already reversed A. What must you save before setting B.next to A? | B’s original next pointer to C | Text |
| ll-applied-practice-4 | ll | A doubly linked list contains A ↔ B ↔ C. Which links must change to unlink B? | A.next becomes C and C.prev becomes A | Text |
| ll-applied-practice-5 | ll | A singly linked list has a tail pointer. Which operation can still require scanning the whole list? | Remove the tail | Text |
| hash:1 | hash | Why do we mark a deleted slot as deleted (a tombstone) instead of emptying it? | An empty slot would break the probe chain for keys placed after it | Text |
| hash:2 | hash | Why is a prime table size recommended? | It spreads keys out and reduces collisions | Text |
| hash:3 | hash | Which probing method uses f(i) = i²? | Quadratic probing | Text |
| hash:4 | hash | In double hashing, why must H2(key) never be 0? | You would probe the same slot forever | Text |
| hash:5 | hash | What is the average Big O for search in a well-sized hash table? | O(1) | Text |
| hash:6 | hash | What is a perfect hash function? | One with no collisions for the given keys | Text |
| hash:7 | hash | With chaining, what happens on a collision? | The key is added to a linked list at that index | Text |
| hash:8 | hash | What is primary clustering? | Linear probing makes runs of filled slots that keep growing | Text |
| hash:9 | hash | Open addressing slots can be in which 3 states? | Occupied, previously deleted, never occupied | Text |
| hash:10 | hash | Hashing phone numbers by their last 4 digits with a table of 10,000 is an example of: | A hash function h(x) | Text |
| hash-final-practice-1 | hash | Use h(k) = k mod 7 and linear probing. Insert 12, 19, then 26 into an empty table. Where does 26 land? | Index 0 | Attached |
| hash-final-practice-2 | hash | A search probes a deleted slot before reaching the key’s current position. How should it handle the deleted slot? | Continue probing | Attached |
| hash-applied-practice-1 | hash | Use a table of size 11 and h(k) = k mod 11. Slots 2 and 3 are occupied. When inserting 13 with quadratic probes (h + i²) mod 11, starting at i = 0, what is the next index after those two collisions? | 6 | Attached |
| hash-applied-practice-2 | hash | A chained hash table has 24 keys in 8 buckets. What is its load factor? | 3 | Attached |
| hash-applied-practice-3 | hash | With double hashing, the home index is 6 in a table of size 7 and the probe step is 3. If 6 and the next probe are occupied, which index is probed third? | 5 | Attached |
| hash-applied-practice-4 | hash | A table of size 10 uses a double-hash step of 4. Starting at index 1, how many distinct slots are visited before a repeat? | 5 | Attached |
| hash-applied-practice-5 | hash | A separate-chaining table of size 5 uses h(k) = k mod 5. Insert 7, 12, and 8. How many keys are in bucket 2? | 2 | Attached |
| heap:1 | heap | What does the shape rule for a heap say? | It is a complete tree: every level is full except the last, which fills left to right | Text |
| heap:2 | heap | In a min-heap, where is the smallest value? | At the root | Text |
| heap:3 | heap | With the root at index 0, what are the children of index i? | 2i + 1 and 2i + 2 | Text |
| heap:4 | heap | What is the Big O of heap sort? | O(n log n) | Text |
| heap:5 | heap | After removing the root, which value moves to the top before bubbling down? | The last element in the array | Text |
| heap:6 | heap | Is a heap the same thing as a binary search tree? | No, siblings can be in any order | Text |
| heap-final-practice-1 | heap | Insert 2 into the min-heap [3, 7, 5, 11, 9]. What is the resulting array? | [2, 7, 3, 11, 9, 5] | Attached |
| heap-final-practice-2 | heap | Remove the minimum from [2, 6, 4, 9, 8, 7]. What is the resulting min-heap array? | [4, 6, 7, 9, 8] | Attached |
| heap-applied-practice-1 | heap | Insert 2 into the min-heap array [3, 6, 5, 9, 8]. What is the array after sifting up? | [2, 6, 3, 9, 8, 5] | Attached |
| heap-applied-practice-2 | heap | Remove the maximum from [12, 9, 10, 4, 6, 8], a max heap. After moving the last item to the root and sifting down, what is the heap? | [10, 9, 8, 4, 6] | Attached |
| heap-applied-practice-3 | heap | Which array is a valid min heap with zero-based indexing? | [1, 4, 2, 8, 5, 3] | Text |
| heap-applied-practice-4 | heap | A zero-based min heap is [2, 6, 4, 9, 8, 7]. Decrease the key at index 4 from 8 to 1, then restore the heap. What is the new array? | [1, 2, 4, 9, 6, 7] | Attached |
| heap-applied-practice-5 | heap | In a zero-based heap array of length 9, what is the last index that has a child? | 3 | Attached |
| sets:1 | sets | What does the symmetric difference A Δ B contain? | Elements in exactly one of A or B | Text |
| sets:2 | sets | Can a set contain the same element twice? | No, every element is unique | Text |
| sets:3 | sets | If A ⊆ B, what is A ∩ B? | A | Text |
| sets:4 | sets | A hash table is a good way to build a set because membership checks are: | O(1) on average | Text |
| sets-applied-practice-1 | sets | A = {1, 3, 5, 7} and B = {3, 4, 5, 8}. What is A Δ B? | {1, 4, 7, 8} | Text |
| sets-applied-practice-2 | sets | A has 12 items, B has 9, and the union has 16. How many items are in both? | 5 | Text |
| sets-applied-practice-3 | sets | U = {1, 2, 3, 4, 5, 6}, A = {1, 2, 5}, and B = {2, 4, 6}. What is U minus (A ∪ B)? | {3} | Text |
| sets-applied-practice-4 | sets | A = {1, 2, 4}, B = {2, 3, 4}, and C = {4, 5}. What is (A ∩ B) ∪ C? | {2, 4, 5} | Text |
| sets-applied-practice-5 | sets | A = {2, 4, 6} and B = {4, 6, 8, 10}. Which operation gives {8, 10}? | B minus A | Text |
| sets-applied-practice-6 | sets | Every member of A belongs to B. A has 4 members and B has 7. How big is their symmetric difference? | 3 | Text |
| graph:1 | graph | How many edges does a spanning tree of a graph with V vertices have? | V - 1 | Text |
| graph:2 | graph | Which algorithm needs a start node and grows one tree outward? | Prim's | Text |
| graph:3 | graph | Kruskal's algorithm skips an edge when: | It would create a cycle | Text |
| graph:4 | graph | What does Dijkstra's algorithm find? | The shortest path from one start node to every other node | Text |
| graph:5 | graph | Dijkstra does not work correctly when edges have: | Negative weights | Text |
| graph:6 | graph | BFS explores nodes using a: | Queue | Text |
| traversal-final-practice-1 | graph | Undirected edges are A–B, A–C, B–D, and C–E. BFS starts at A and inspects neighbors alphabetically. What is the visit order? | A, B, C, D, E | Attached |
| traversal-final-practice-2 | graph | Which representation uses Θ(V + E) space for a sparse graph and lets you iterate directly over each vertex’s neighbors? | Adjacency lists | Text |
| mst-final-practice-1 | graph | Undirected edges are A–B(1), A–C(3), B–C(2), C–D(4), B–D(6). What is the total weight of the MST? | 7 | Attached |
| mst-final-practice-2 | graph | Prim starts at A with edges A–B(1), A–C(3), B–C(2), C–D(4), B–D(6). Which edge does it take second? | B–C | Attached |
| mst-final-practice-3 | graph | Kruskal has accepted A–B(1) and B–C(2). The next sorted edge is A–C(3). What happens? | Skip A–C because A and C are already connected | Text |
| dijkstra-final-practice-1 | graph | Directed edges are S→A(7), S→B(2), B→A(1), A→G(3), B→G(8). What is the shortest path from S to G? | S→B→A→G, cost 6 | Text |
| dijkstra-final-practice-2 | graph | In Dijkstra, d(B) = 2 and d(A) = 7. Relaxing B→A with weight 1 changes A’s distance and predecessor to what? | Distance 3, predecessor B | Attached |
| dijkstra-final-practice-3 | graph | Why can a negative edge make Dijkstra’s algorithm give an incorrect result? | A vertex marked final might still be improved later | Text |
| graph-applied-practice-1 | graph | An undirected graph has 9 vertices in 3 connected components. How many edges does a spanning forest with one tree per component have? | 6 | Text |
| graph-applied-practice-2 | graph | An undirected graph has edges A–B, B–C, C–A, and C–D. Which single edge disconnects the graph if removed? | C–D | Text |
| graph-applied-practice-3 | graph | A simple undirected graph has degrees 3, 3, 2, 2, 2. How many edges does it have? | 6 | Text |
| graph-applied-practice-4 | graph | A connected undirected graph has 6 vertices and 6 edges. What follows? | It contains a cycle | Text |
| traversal-applied-practice-1 | graph | BFS starts at A on the undirected edges A–B, A–C, B–D, C–E, D–F. Neighbors are considered alphabetically. What is the visit order? | A, B, C, D, E, F | Text |
| traversal-applied-practice-2 | graph | Recursive DFS starts at A on the undirected edges A–B, A–C, B–D, C–E, and D–E. Neighbors are considered alphabetically. What is the discovery order? | A, B, D, E, C | Attached |
| traversal-applied-practice-3 | graph | BFS has already enqueued D from B. While visiting C, it finds another edge to D. What should it do if vertices are marked on enqueue? | Leave D where it is in the queue | Text |
| traversal-applied-practice-4 | graph | You need all connected components of an undirected graph. BFS from A finishes with some vertices still unvisited. What should you do next? | Start another BFS at any unvisited vertex | Text |
| mst-applied-practice-1 | graph | Undirected edges are A–B (2), A–C (5), B–C (3), B–D (6), C–D (4). What is the minimum spanning tree weight? | 9 | Attached |
| mst-applied-practice-2 | graph | Prim’s tree currently contains A and B. Available edges are A–B (1), A–C (7), B–D (4), and C–D (2). Which edge is added next? | B–D | Attached |
| mst-applied-practice-3 | graph | In a cycle with edge weights 1, 4, 6, and 6, which deletion leaves a minimum spanning tree? | Delete either edge of weight 6 | Text |
| dijkstra-applied-practice-1 | graph | Edges are A–B (6), A–C (2), C–B (1), C–D (7), B–D (2), undirected. What shortest path goes from A to D? | A → C → B → D | Text |
| dijkstra-applied-practice-2 | graph | A relaxation considers U → V with weight 4. The current distances are d(U) = 7 and d(V) = 9. What changes? | Neither V’s distance nor its predecessor | Attached |
| dijkstra-applied-practice-3 | graph | Directed edges are S → A (2), S → B (5), and B → A (−6). Why can standard Dijkstra get A wrong? | A may be finalized before the later path through B lowers its distance | Text |
| avl:1 | avl | What does HB(1) mean? | At every node, left and right subtree heights differ by at most 1 | Text |
| avl:2 | avl | Balance factor &gt; 1 means the node is: | Left heavy | Text |
| avl:3 | avl | Which cases need two rotations? | Left-Right and Right-Left (the zig-zags) | Text |
| avl:4 | avl | Search, insert and delete in an AVL tree are: | O(log n) | Text |
| avl:5 | avl | In the leftRotate(x) C code, which node is returned? | y, the old right child of x | Text |
| avl:6 | avl | After an AVL delete, how many levels might need a rotation? | Possibly more than one, all the way up | Text |
| avl-final-1 | avl | Insert 6 into a BST with root 8, left child 4, and right child 12. Where does 6 go? | Right child of 4 | Text |
| avl-final-2 | avl | A BST node with two children is removed using its inorder successor. Where is the successor found? | The minimum key in its right subtree | Text |
| avl-final-3 | avl | What is the worst-case search time in an ordinary BST that has become a chain? | O(n) | Text |
| bst-final-practice-1 | avl | Delete root 20 by using its inorder successor. Its right subtree is rooted at 32, with left child 25, and 25 has right child 28. What replaces 32’s left link? | 28 | Text |
| bst-final-practice-2 | avl | Insert distinct keys 2, 4, 6, 8 into an ordinary BST in that order. How many keys are compared when searching for 8? | 4 | Text |
| avl-final-practice-1 | avl | Insert 30, 10, 20 into an empty AVL tree. Which rotations repair the first imbalance? | Left at 10, then right at 30 | Text |
| avl-final-practice-2 | avl | Insert 10, 30, 20 into an empty AVL tree. What is the root after rebalancing? | 20 | Attached |
| avl-final-practice-3 | avl | A node has left height 1 and right height 3. With balance defined as left height minus right height, what is its balance factor? | −2 | Text |
| avl-applied-practice-1 | avl | Insert 30, 10, 20 into an empty AVL tree. Which key becomes the root after rebalancing? | 20 | Attached |
| avl-applied-practice-2 | avl | Define balance factor as left height minus right height. A node has left height 1 and right height 3. Its right child is right-heavy. Which rotation repairs this right-right imbalance? | A single left rotation at the node | Text |
| avl-applied-practice-3 | avl | A node has left height 2 and right height 3. Deleting a leaf reduces the left height to 1 while the right height stays 3. What is the new balance factor, left minus right? | −2 | Text |
| bst-applied-practice-1 | avl | Insert 9, 4, 13, 6, 5 into an empty unbalanced BST. What search path reaches 5? | 9 → 4 → 6 → 5 | Text |
| bst-applied-practice-2 | avl | Delete a BST node with key 20 using its inorder successor. Its right subtree contains root 32 with left child 27 and right child 40. What replaces 20? | 27 | Text |
| bst-applied-practice-3 | avl | What is the height in edges after inserting 2, 5, 8, 11 into an empty ordinary BST, without rebalancing? | 3 | Text |
| skip:1 | skip | What is the search pattern for a skip list? | Start at the top, move right, then drop down | Text |
| skip:2 | skip | How does a new key decide how many levels it rises to? | Coin flips | Text |
| skip:3 | skip | Expected Big O for search in a skip list: | O(log n) | Text |
| skip:4 | skip | Every level of a skip list starts and ends with: | -∞ and +∞ | Text |
| skip:5 | skip | S0, the bottom level of a skip list, contains: | Every key in sorted order | Text |
| skip-final-practice-1 | skip | You are at key 10 on an upper skip-list level. The next key on that level is 30. You seek key 24. What is your next move? | Drop down from 10 | Text |
| skip-final-practice-2 | skip | With independent fair-coin promotions, what are the expected and worst-case search times in a standard skip list? | Expected O(log n), worst-case O(n) | Text |
| skip-applied-practice-1 | skip | The top level has keys 10 → 30 → 60. You are searching for 48 and have reached 30. What is the next move? | Drop down from 30 | Text |
| skip-applied-practice-2 | skip | Promotion succeeds on two consecutive coin flips and then fails. Counting the base level, how many levels contain the new node? | 3 | Text |
| skip-applied-practice-3 | skip | Every node in a skip list lands only on the base level. What is the worst-case time to search for a key larger than all n stored keys? | Θ(n) | Text |
| skip-applied-practice-4 | skip | Two levels of a skip list contain key 18. After deleting 18 from the base level, what must happen at the upper level? | Unlink 18 there too | Text |
| skip-applied-practice-5 | skip | At the base level, a search has reached 20 and the next key is 27. What is the result of searching for 24? | 24 is absent | Text |
| bigo:1 | bigo | What is the Big O of: Search in a hash table (average)? | O(1) | Text |
| bigo:2 | bigo | What is the Big O of: Search in a hash table (worst, every key collides)? | O(n) | Text |
| bigo:3 | bigo | What is the Big O of: Insert into a binary heap? | O(log n) | Text |
| bigo:4 | bigo | What is the Big O of: Find the min in a min-heap? | O(1) | Text |
| bigo:5 | bigo | What is the Big O of: Heap sort? | O(n log n) | Text |
| bigo:6 | bigo | What is the Big O of: Search in an AVL tree? | O(log n) | Text |
| bigo:7 | bigo | What is the Big O of: Search in an unbalanced BST (worst case)? | O(n) | Text |
| bigo:8 | bigo | What is the Big O of: Search in a skip list (expected)? | O(log n) | Text |
| bigo:9 | bigo | What is the Big O of: Insert at the head of a linked list? | O(1) | Text |
| bigo:10 | bigo | What is the Big O of: Search in a linked list? | O(n) | Text |
| bigo:11 | bigo | What is the Big O of: Remove the min from a min-heap? | O(log n) | Text |
| bigo:12 | bigo | What is the Big O of: Insert into an AVL tree? | O(log n) | Text |
| bigo:13 | bigo | What does Big O describe? | An upper bound: the worst case growth | Text |
| bigo:14 | bigo | What does Big Omega (Ω) give? | A lower bound on growth | Text |
| bigo:15 | bigo | When do we say f(n) is Θ(g(n))? | When it is both O(g(n)) and Ω(g(n)) | Text |
| bigo:16 | bigo | Is f(n) = 3n + 2 in O(n²)? | Yes, but it is not a tight bound | Text |
| bigo:17 | bigo | In CS, "log n" usually means: | log base 2 | Text |
| bigo:18 | bigo | Developer A's algorithm takes 3 min on an old laptop. B's takes 59 s in a fast lab. Which is better? | You cannot tell from times on different machines | Text |
| bigo-final-practice-1 | bigo | An outer loop runs n times. On iteration i, its inner loop runs i times. What is the tight running-time bound? | Θ(n²) | Text |
| bigo-final-practice-2 | bigo | A first loop scans n items. A separate second loop repeatedly halves n. What is the tight total running-time bound? | Θ(n) | Text |
| bigo-final-practice-3 | bigo | An outer loop doubles i from 1 while i ≤ n. Its inner loop runs i times. For n a power of two, what is the tight bound? | Θ(n) | Text |
| bigo-applied-practice-1 | bigo | How many times does count increase when n = 10? | 4 | Text |
| bigo-applied-practice-2 | bigo | Each pass scans the current array and discards half of it. Starting with 16 items, passes scan 16, 8, 4, 2, and 1 items. What is the tight total time for n items? | Θ(n) | Text |
| bigo-applied-practice-3 | bigo | The code calls work once per inner iteration. How many times does it call work when n = 6? | 15 | Text |
| sort:1 | sort | Which input makes bubble sort (with the swapped flag) finish fastest? | Already sorted, like 2, 5, 12, 34 | Text |
| sort:2 | sort | After one full pass of bubble sort, what is guaranteed? | The largest value is at the end | Text |
| sort:3 | sort | In the slides' quick sort, which element is the pivot? | The last element, arr[high] | Text |
| sort:4 | sort | What is quick sort's worst case? | O(n²) | Text |
| sort:5 | sort | What is quick sort's average case? | O(n log n) | Text |
| sort:6 | sort | What is insertion sort's worst case? | O(n²) | Text |
| sort:7 | sort | Why is the two-array version of insertion sort wasteful? | It uses two arrays when the used slots always add up to n | Text |
| sort:8 | sort | What does the partition function return? | The final index of the pivot | Text |
| sort-final-1 | sort | Merge the sorted runs [2, 7] and [1, 5]. What are the first two output values? | 1, 2 | Attached |
| sort-final-2 | sort | What is the worst-case time complexity of standard merge sort? | O(n log n) | Text |
| sort-final-3 | sort | How can a standard merge preserve stability when two keys tie? | Take the equal key from the left run first | Text |
| sort-final-practice-1 | sort | Insertion sort starts with [3, 7, 2, 5]. What is the array just after inserting 2 into the sorted prefix? | [2, 3, 7, 5] | Attached |
| sort-final-practice-2 | sort | Quicksort always chooses the last element as pivot. What is the running time on already ascending distinct keys? | Θ(n²) | Text |
| sort-applied-practice-1 | sort | Run one left-to-right bubble-sort pass on [4, 1, 3, 2]. What does the array look like at the end of that pass? | [1, 3, 2, 4] | Attached |
| sort-applied-practice-2 | sort | Merge [2, 7, 9] and [1, 5, 8] in ascending order. Immediately after emitting 1, 2, 5, how many elements remain in each input? | Two on the left, one on the right | Attached |
| sort-applied-practice-3 | sort | A stable sort orders (7,A), (4,B), (7,C), (4,D) by number, ascending. What is the resulting order of the letters? | B, D, A, C | Text |
| stack:1 | stack | A stack behaves like: | LIFO: Last In, First Out | Text |
| stack:2 | stack | In an array stack with top = -1 meaning empty, how do you check if it is empty? | top == -1 | Text |
| stack:3 | stack | For int num[100], when is the array stack full? | top == 99 | Text |
| stack:4 | stack | Which end of the array should be the top of the stack? | The end (highest used index) | Text |
| stack:5 | stack | Which is not a common use of a stack? | Serving customers in arrival order | Text |
| stack:6 | stack | Why do computers like postfix (RPN)? | No parentheses needed, easy to evaluate with a stack | Text |
| stack-final-practice-1 | stack | Evaluate the postfix expression 8 3 − 2 ×. | 10 | Attached |
| stack-applied-practice-1 | stack | Evaluate the postfix expression 12 4 2 × −. | 4 | Attached |
| stack-applied-practice-2 | stack | An array stack uses top as the last item index. If top starts at 2, what is top after a pop, two pushes, and another pop? | 2 | Text |
| queue:1 | queue | A queue behaves like: | FIFO: First In, First Out | Text |
| queue:2 | queue | Where are items inserted and removed in a queue? | Inserted at the back, removed from the front | Text |
| queue:3 | queue | Why does the array queue move front instead of shifting every item left? | Shifting is O(n), moving front is O(1) | Text |
| queue:4 | queue | Which formula picks the next insert position in a circular queue? | (back + 1) % QUEUE_SIZE | Text |
| queue:5 | queue | Push A, B, C onto a stack (popping any time). Which output is impossible? | C, A, B | Text |
| queue:6 | queue | Insert A, B, C into a queue. What orders can come out? | Only A, B, C | Text |
| queue-final-practice-1 | queue | A circular queue of capacity 5 uses back as the index of the last item. If back = 4 and there is one free slot, where does the next item go? | Index 0 | Text |
| queue-applied-practice-1 | queue | Enqueue A, B, C into an empty queue, dequeue once, and enqueue D. What do the next two dequeues return? | B, C | Attached |
| queue-applied-practice-2 | queue | A capacity-6 circular queue has front = 4 and count = 3. Front indexes the first item. After two removals and one insertion, what are front and count? | front = 0, count = 2 | Text |
| recur:1 | recur | Every good recursive function needs a: | Base case where the recursion stops | Text |
| recur:2 | recur | What happens if a recursive function has no base case? | Stack overflow (infinite recursion) | Text |
| recur:3 | recur | A downside of recursion compared to a loop: | Function call overhead and extra stack memory | Text |
| recur:4 | recur | Finding a word by opening the dictionary in the middle and repeating on one half is: | O(log n) | Text |
| recur:5 | recur | Which sort from the slides is naturally recursive? | Quick sort | Text |
| recur-final-1 | recur | A recursive function makes two calls on n/2 and does O(1) work per call. With n a power of two, how many leaves are in its recursion tree? | n | Text |
| recur-final-2 | recur | A function splits into two calls on n/2 and spends O(n) work outside those calls. What is the total running time? | O(n log n) | Text |
| recur-final-practice-1 | recur | f(n) returns immediately at n = 0. Otherwise it calls f(n − 1) and then prints n. What does f(3) print? | 1, 2, 3 | Text |
| recur-final-practice-2 | recur | A recursive function calls itself twice on n/2 until n = 1. How many frames can be active at once, including the first call, when n = 16? | 5 | Text |
| recur-applied-practice-1 | recur | What value does f(6) return? | 12 | Text |
| recur-applied-practice-2 | recur | A function calls itself twice with n − 1 until n = 0. Starting at n = 3, how many calls occur in total, including the first call and the base cases? | 15 | Text |
| recur-applied-practice-3 | recur | For a call with n = 3, when is the base case reached and the first output produced? | Base case first, then the first output | Text |
| tree:1 | tree | A node with no parent is the: | Root | Text |
| tree:2 | tree | A node with no children is a: | Leaf (external node) | Text |
| tree:3 | tree | Which traversal is used to total up file sizes in a directory tree? | Postorder | Text |
| tree:4 | tree | In a linked tree node with only left and right pointers, what is hard to find? | The parent | Text |
| tree:5 | tree | A full (proper) binary tree is one where every node has: | 0 or 2 children | Text |
| tree:6 | tree | Preorder traversal is a form of: | Depth-first search | Text |
| tree-final-practice-1 | tree | Root A has left child B and right child C. B has only a right child D. What is the postorder traversal? | D, B, C, A | Text |
| tree-final-practice-2 | tree | A binary tree stores its root at array index 0. Which index is the parent of a node at index 8? | 3 | Attached |
| tree-applied-practice-1 | tree | Root R has left child A and right child B. A has right child C, and B has left child D. What is the postorder traversal? | C, A, D, B, R | Text |
| tree-applied-practice-2 | tree | A binary tree has 7 nodes. What is the smallest possible height measured in edges? | 2 | Text |
| tree-applied-practice-3 | tree | A full binary tree has 5 internal nodes, each with two children. How many leaves does it have? | 6 | Attached |
| huffman-final-1 | huffman | The remaining Huffman weights are 2, 4, 7, and 9. What is the first new weight? | 6 | Attached |
| huffman-final-2 | huffman | After merging weights 2 and 4, the remaining weights are 6, 7, and 9. Which pair is merged next? | 6 and 7 | Attached |
| huffman-final-3 | huffman | A code table has A = 0, B = 10, C = 110, D = 111. Decode 101100. | BCA | Attached |
| huffman-final-4 | huffman | Using A = 0, B = 10, C = 110, D = 111, how many bits encode ABDA? | 7 | Attached |
| huffman-final-5 | huffman | Which code table is prefix-free? | 0, 10, 11 | Text |
| huffman-final-6 | huffman | A frequency is 5 and its Huffman code is 3 bits long. What does it contribute to weighted path length? | 15 | Attached |
| huffman-final-7 | huffman | Two Huffman nodes have equal weights. What can change if a tie is broken differently? | The exact bit assignments | Text |
| huffman-final-practice-1 | huffman | Given symbol weights 1, 1, 3, and 5, what is the total number of bits for an optimal Huffman encoding of those occurrences? | 17 | Attached |
| huffman-final-practice-2 | huffman | A prefix code assigns A = 0, B = 10, C = 110, and D = 111. What happens when you try to decode 0110? | It decodes to AC | Attached |
| huffman-applied-practice-1 | huffman | A prefix code uses A = 0, B = 10, C = 110, and D = 111. Decode 110010111. | CABD | Attached |
| huffman-applied-practice-2 | huffman | Symbols A, B, C, D have frequencies 2, 3, 7, 11. Huffman first merges A and B. Which weights are merged on the next step? | 5 and 7 | Attached |
| huffman-applied-practice-3 | huffman | A occurs 8 times, B 4, and C 2. Their prefix codes have lengths 1, 2, and 2 respectively. How many bits encode all 14 symbols, excluding the codebook? | 20 | Attached |
| astar-final-1 | astar | A has g = 4 and h = 1. B has g = 2 and h = 4. Which entry does A* expand next? | A | Text |
| astar-final-2 | astar | An edge from S to A costs 2. If h(A) = 3, what is f(A) immediately after expanding S? | 5 | Text |
| astar-final-3 | astar | A already has g = 6. A new route reaches A from B with g(B) = 2 and edge cost 3. What is the new g(A)? | 5 | Text |
| astar-final-4 | astar | If h(n) = 0 for every node with nonnegative edges, what determines A* priority? | Cost from the start, as in uniform-cost search | Text |
| astar-final-5 | astar | A heuristic gives h(A) = 8, but the cheapest route from A to the goal costs 5. Is it admissible? | No | Text |
| astar-final-6 | astar | An edge u → v costs 2, h(u) = 5, and h(v) = 2. Does this edge satisfy consistency? | No, because 5 &gt; 2 + 2 | Text |
| astar-final-7 | astar | With a consistent heuristic, when does this A* graph search accept the goal? | When the goal is removed from the frontier with the smallest f value | Text |
| astar-final-practice-1 | astar | A* has two frontier entries. X has g = 7 and h = 0. Y has g = 3 and h = 2. What is expanded next? | Y, with f = 5 | Text |
| astar-final-practice-2 | astar | An edge A→B costs 4. If h(A) = 7, what is the smallest h(B) that satisfies consistency on this edge? | 3 | Text |
| astar-applied-practice-1 | astar | A* has three open nodes: A has g = 3, h = 6; B has g = 5, h = 2; C has g = 2, h = 6. Which is expanded next? | B | Text |
| astar-applied-practice-2 | astar | The true cheapest costs to the goal from A, B, C are 6, 2, 4. Which set of estimates is admissible for all three nodes? | h(A) = 6, h(B) = 1, h(C) = 4 | Text |
| astar-applied-practice-3 | astar | A directed edge A → B costs 2 and h(B) = 4. What is the largest value of h(A) allowed by consistency on this edge? | 6 | Text |
| bplus-final-1 | bplus | Where are the data records or record pointers in a B+ tree? | In the leaves | Text |
| bplus-final-2 | bplus | An overflowing leaf [4, 8, 12, 16] splits into [4, 8] and [12, 16]. Which key is copied to the parent? | 12 | Text |
| bplus-final-3 | bplus | The root separator is 12 and each separator equals the smallest key in its right subtree. Which subtree is searched for key 12? | Right | Text |
| bplus-final-4 | bplus | After reaching the first matching record in a B+ tree, how does an inclusive range scan continue? | Follow leaf links until a key is greater than the upper bound | Text |
| bplus-final-5 | bplus | Which operation copies a key up while keeping that record in the leaf? | A B+ tree leaf split | Text |
| bplus-final-6 | bplus | What remains true after a B+ root split? | All leaves are still at the same depth | Text |
| bplus-final-7 | bplus | Does leaf capacity always equal the maximum number of internal children? | No, use the capacities stated in the question | Text |
| bplus-final-practice-1 | bplus | A B+ root separator is 15, the smallest key in the right leaf. Where do you retrieve the record for key 15? | The right leaf | Text |
| bplus-final-practice-2 | bplus | Linked leaves are [3, 6] → [9, 12] → [15, 18]. Which keys are returned by the inclusive range [6, 15]? | 6, 9, 12, 15 | Text |
| bplus-applied-practice-1 | bplus | A B+ leaf splits into left keys [2, 4] and right keys [6, 8]. The parent uses the smallest key of each right child as its separator. What happens to 6? | A copy goes to the parent and 6 remains in the right leaf | Text |
| bplus-applied-practice-2 | bplus | Leaves are [3, 7] → [10, 14] → [18, 22]. Which keys are at least 7 and less than 18? | 7, 10, 14 | Text |
| bplus-applied-practice-3 | bplus | A range query has located its first matching leaf. What does it use to scan subsequent leaves in order? | The leaf-to-leaf next pointers | Text |
| pvsnp-final-1 | pvsnp | Which statement must hold whether or not P = NP? | P is a subset of NP | Text |
| pvsnp-final-2 | pvsnp | What does showing that a yes certificate can be checked in polynomial time establish? | Membership in NP | Text |
| pvsnp-final-3 | pvsnp | To prove a decision problem X is NP-hard using a known NP-complete problem K, which direction do you need? | K reduces to X | Text |
| pvsnp-final-4 | pvsnp | What two parts are required for NP-completeness? | In NP and NP-hard | Text |
| pvsnp-final-5 | pvsnp | If one NP-complete decision problem gets a polynomial-time algorithm, what follows? | P = NP | Text |
| pvsnp-final-6 | pvsnp | Which question is a decision version of a shortest-path problem? | Is there a path costing at most K? | Text |
| pvsnp-final-7 | pvsnp | What is a polynomially checkable certificate for the existence of a Hamiltonian cycle? | A proposed vertex order that visits each vertex once and returns to the start | Text |
| pvsnp-final-8 | pvsnp | Is P = NP currently known? | It is an open problem | Text |
| pvsnp-final-practice-1 | pvsnp | A proposed certificate for Hamiltonian cycle lists the vertices in order. What must the verifier check? | Every vertex appears exactly once and all consecutive pairs, including last to first, are edges | Text |
| pvsnp-final-practice-2 | pvsnp | To prove problem X is NP-hard using a known NP-complete problem Y, which direction should the polynomial-time reduction go? | From Y to X | Text |
| pvsnp-applied-practice-1 | pvsnp | A solver for one NP-complete decision problem is proved to run in polynomial time. What follows? | P = NP | Text |
| pvsnp-applied-practice-2 | pvsnp | A poly-time reduction converts problem X into problem Y, and Y already has a poly-time solver. What can you conclude? | X is in P | Text |
| pvsnp-applied-practice-3 | pvsnp | For the decision version of Vertex Cover, what does a certificate claiming “yes” for input (G, k) need to provide? | At most k vertices incident to every edge | Text |
| btree-final-1 | btree | A B-tree node has keys [10, 20]. Which interval’s child is searched for 15? | Between 10 and 20 | Attached |
| btree-final-2 | btree | A B-tree root can hold at most two keys. It temporarily contains [4, 8, 12]. What becomes the new root key after splitting it? | 8 | Attached |
| btree-final-3 | btree | In a standard B-tree search, what happens when the target equals a key in an internal node? | The key is found | Text |
| btree-final-4 | btree | After a B-tree root splits, what happens to the depth of the leaves? | All leaves become one level deeper | Text |
| btree-final-practice-1 | btree | A B-tree root holds [20]. Its right leaf overflows to [24, 28, 35] and the median is promoted. What are the root’s keys afterward? | [20, 28] | Attached |
| btree-final-practice-2 | btree | A B-tree node has three keys. If it is an internal node, how many children does it have? | 4 | Text |
| btree-applied-practice-1 | btree | A B-tree internal node has keys [12, 30, 48]. Number its children 0 through 3 from left to right. Which child can contain 44? | Child 2 | Attached |
| btree-applied-practice-2 | btree | A B-tree permits at most 2 keys per node. Insert 15 into a leaf containing [10, 20]. When that leaf splits, which key moves up? | 15 | Attached |
| btree-applied-practice-3 | btree | In a B-tree of order 5, where order means maximum children, what is the maximum number of keys in a node? | 4 | Attached |


## Exam lab generated exercises

The Hash Table Practice generator has visual traces for linear, quadratic, double hashing, chaining, and deletion/search. Mixed mode draws from those same families. Cumulative quiz and exam selection shuffle the fixed rows below.


## Exam lab fixed questions and exercises (353)


| ID | Topic | Prompt | Answer | Walkthrough |
| --- | --- | --- | --- | --- |
| rows[0] | Big O | Direct access to array element a[2] is… | O(1) | Text |
| rows[1] | Big O | A single loop from 0 to n-1 is… | O(n) | Text |
| rows[2] | Big O | Three nested loops, each running n times, are… | O(n³) | Text |
| rows[3] | Big O | Which grows more slowly for large n? | O(log n) | Text |
| rows[4] | Sorting | Is bubble sort the fastest asymptotic sorting algorithm? | No | Text |
| rows[5] | Linked lists | The tail points back to the head in a… | circular list | Text |
| rows[6] | Big O | A do-while loop that decrements n until it reaches zero runs in… | O(n) | Text |
| rows[7] | Big O | An index doubled each iteration runs in… | O(log n) | Text |
| rows[8] | Stacks and queues | A deque supports removal from… | both ends | Text |
| rows[9] | Recursion | Must recursion have a terminating base case? | Yes | Text |
| rows[10] | Trees | Can a binary tree be stored in an array? | Yes | Text |
| rows[11] | Trees | The first inserted key in an empty BST becomes the… | root | Text |
| rows[12] | Trees | A parent-child hierarchy of nodes is a… | tree | Text |
| rows[13] | Trees | With root A, left B, right C, inorder is… | B A C | Text |
| rows[14] | Trees | Can a key larger than 10 be in the left subtree of BST root 10? | No | Text |
| rows[15] | Huffman | A leaf reached by edges 0, 0, 0 has code… | 000 | Text |
| rows[16] | Sets | A={1,2}, B={2,3}. Their intersection is… | {2} | Text |
| rows[17] | Sets | A set contains… | distinct elements | Text |
| rows[18] | Huffman | Huffman coding is used for… | data compression | Text |
| rows[19] | Graphs | A spanning tree with 8 vertices has… | 7 edges | Text |
| rows[20] | Graphs | A weighted cycle has edges 4,2,5,6,3. MST weight? | 14 | Text |
| rows[21] | Graphs | Shortest paths from a source with nonnegative edge weights: | Dijkstra | Text |
| rows[22] | Graphs | A connected undirected graph has a path between… | every pair of vertices | Text |
| rows[23] | AVL trees | At every AVL node subtree heights differ by at most… | 1 | Text |
| rows[24] | AVL trees | Worst case AVL insertion time is… | O(log n) | Text |
| rows[25] | AVL trees | An AVL tree must also satisfy BST ordering. | True | Text |
| rows[26] | Skip lists | A skip list typically promotes levels… | randomly | Text |
| rows[27] | B-trees | Can a B-tree node have multiple keys? | Yes | Text |
| rows[28] | B-trees | Maximum children of order 100 B-tree under the quiz convention: | 100 | Text |
| rows[29] | Big O | An n loop around a doubling loop is… | O(n log n) | Text |
| rows[30] | Stacks and queues | push(U), push(F), pop() returns… | F | Text |
| rows[31] | Hash tables | Linear probing checks after index h… | (h+1)%size | Visual |
| rows[32] | Heaps | Left child at zero-based heap index i is… | 2*i+1 | Text |
| rows[33] | Sorting | Merge sort worst case is… | O(n log n) | Text |
| rows[34] | Graph traversal | Which structure stores the frontier in BFS? | Queue | Text |
| rows[35] | Graph traversal | Which traversal goes down a branch before backtracking? | DFS | Text |
| rows[36] | Minimum spanning trees | Prim’s tree contains A and B. Edges to new vertices are B–C (4) and A–D (6). Which edge is added next? | B–C | Visual |
| rows[37] | Minimum spanning trees | Kruskal has connected A–B and B–C. What should it do with A–C? | Skip it | Text |
| rows[38] | Shortest paths | Dijkstra has tentative distances B = 5, C = 2, and D = 6. Which unfinished vertex is finalized next? | C | Text |
| rows[39] | Shortest paths | The best distance to A is 3. An edge A → B costs 2. B currently has distance 9. What is its new distance? | 5 | Visual |
| rows[40] | Huffman | The remaining Huffman weights are 2, 4, 7, and 9. What is the first new weight? | 6 | Visual |
| rows[41] | Huffman | After merging weights 2 and 4, the remaining weights are 6, 7, and 9. Which pair is merged next? | 6 and 7 | Visual |
| rows[42] | Huffman | A code table has A = 0, B = 10, C = 110, D = 111. Decode 101100. | BCA | Visual |
| rows[43] | Huffman | Using A = 0, B = 10, C = 110, D = 111, how many bits encode ABDA? | 7 | Visual |
| rows[44] | Huffman | Which code table is prefix-free? | 0, 10, 11 | Text |
| rows[45] | Huffman | A frequency is 5 and its Huffman code is 3 bits long. What does it contribute to weighted path length? | 15 | Visual |
| rows[46] | Huffman | Two Huffman nodes have equal weights. What can change if a tie is broken differently? | The exact bit assignments | Text |
| rows[47] | A* | A has g = 4 and h = 1. B has g = 2 and h = 4. Which entry does A* expand next? | A | Text |
| rows[48] | A* | An edge from S to A costs 2. If h(A) = 3, what is f(A) immediately after expanding S? | 5 | Text |
| rows[49] | A* | A already has g = 6. A new route reaches A from B with g(B) = 2 and edge cost 3. What is the new g(A)? | 5 | Text |
| rows[50] | A* | If h(n) = 0 for every node with nonnegative edges, what determines A* priority? | Cost from the start, as in uniform-cost search | Text |
| rows[51] | A* | A heuristic gives h(A) = 8, but the cheapest route from A to the goal costs 5. Is it admissible? | No | Text |
| rows[52] | A* | An edge u → v costs 2, h(u) = 5, and h(v) = 2. Does this edge satisfy consistency? | No, because 5 &gt; 2 + 2 | Text |
| rows[53] | A* | With a consistent heuristic, when does this A* graph search accept the goal? | When the goal is removed from the frontier with the smallest f value | Text |
| rows[54] | B+ trees | Where are the data records or record pointers in a B+ tree? | In the leaves | Text |
| rows[55] | B+ trees | An overflowing leaf [4, 8, 12, 16] splits into [4, 8] and [12, 16]. Which key is copied to the parent? | 12 | Text |
| rows[56] | B+ trees | The root separator is 12 and each separator equals the smallest key in its right subtree. Which subtree is searched for key 12? | Right | Text |
| rows[57] | B+ trees | After reaching the first matching record in a B+ tree, how does an inclusive range scan continue? | Follow leaf links until a key is greater than the upper bound | Text |
| rows[58] | B+ trees | Which operation copies a key up while keeping that record in the leaf? | A B+ tree leaf split | Text |
| rows[59] | B+ trees | What remains true after a B+ root split? | All leaves are still at the same depth | Text |
| rows[60] | B+ trees | Does leaf capacity always equal the maximum number of internal children? | No, use the capacities stated in the question | Text |
| rows[61] | P vs. NP | Which statement must hold whether or not P = NP? | P is a subset of NP | Text |
| rows[62] | P vs. NP | What does showing that a yes certificate can be checked in polynomial time establish? | Membership in NP | Text |
| rows[63] | P vs. NP | To prove a decision problem X is NP-hard using a known NP-complete problem K, which direction do you need? | K reduces to X | Text |
| rows[64] | P vs. NP | What two parts are required for NP-completeness? | In NP and NP-hard | Text |
| rows[65] | P vs. NP | If one NP-complete decision problem gets a polynomial-time algorithm, what follows? | P = NP | Text |
| rows[66] | P vs. NP | Which question is a decision version of a shortest-path problem? | Is there a path costing at most K? | Text |
| rows[67] | P vs. NP | What is a polynomially checkable certificate for the existence of a Hamiltonian cycle? | A proposed vertex order that visits each vertex once and returns to the start | Text |
| rows[68] | P vs. NP | Is P = NP currently known? | It is an open problem | Text |
| rows[69] | B-trees | A B-tree node has keys [10, 20]. Which interval’s child is searched for 15? | Between 10 and 20 | Visual |
| rows[70] | B-trees | A B-tree root can hold at most two keys. It temporarily contains [4, 8, 12]. What becomes the new root key after splitting it? | 8 | Visual |
| rows[71] | B-trees | In a standard B-tree search, what happens when the target equals a key in an internal node? | The key is found | Text |
| rows[72] | B-trees | After a B-tree root splits, what happens to the depth of the leaves? | All leaves become one level deeper | Text |
| rows[73] | Sorting | Merge the sorted runs [2, 7] and [1, 5]. What are the first two output values? | 1, 2 | Visual |
| rows[74] | Sorting | What is the worst-case time complexity of standard merge sort? | O(n log n) | Text |
| rows[75] | Sorting | How can a standard merge preserve stability when two keys tie? | Take the equal key from the left run first | Text |
| rows[76] | Recursion | A recursive function makes two calls on n/2 and does O(1) work per call. With n a power of two, how many leaves are in its recursion tree? | n | Text |
| rows[77] | Recursion | A function splits into two calls on n/2 and spends O(n) work outside those calls. What is the total running time? | O(n log n) | Text |
| rows[78] | BST | Insert 6 into a BST with root 8, left child 4, and right child 12. Where does 6 go? | Right child of 4 | Text |
| rows[79] | BST | A BST node with two children is removed using its inorder successor. Where is the successor found? | The minimum key in its right subtree | Text |
| rows[80] | BST | What is the worst-case search time in an ordinary BST that has become a chain? | O(n) | Text |
| rows[81] | Big O | An outer loop runs n times. On iteration i, its inner loop runs i times. What is the tight running-time bound? | Θ(n²) | Text |
| rows[82] | Big O | A first loop scans n items. A separate second loop repeatedly halves n. What is the tight total running-time bound? | Θ(n) | Text |
| rows[83] | Big O | An outer loop doubles i from 1 while i ≤ n. Its inner loop runs i times. For n a power of two, what is the tight bound? | Θ(n) | Text |
| rows[84] | Linked lists | A singly linked list contains A → B → C. You have a pointer to A. Which assignments insert X after A and keep the rest of the list? | Set X.next = A.next, then A.next = X | Text |
| rows[85] | Linked lists | You know the node to remove from a singly linked list, but have only the head and no predecessor pointer. What is the worst-case time for an ordinary unlink? | Θ(n) | Text |
| rows[86] | Stacks and queues | A circular queue of capacity 5 uses back as the index of the last item. If back = 4 and there is one free slot, where does the next item go? | Index 0 | Text |
| rows[87] | Stacks and queues | Evaluate the postfix expression 8 3 − 2 ×. | 10 | Visual |
| rows[88] | Recursion | f(n) returns immediately at n = 0. Otherwise it calls f(n − 1) and then prints n. What does f(3) print? | 1, 2, 3 | Text |
| rows[89] | Recursion | A recursive function calls itself twice on n/2 until n = 1. How many frames can be active at once, including the first call, when n = 16? | 5 | Text |
| rows[90] | Sorting | Insertion sort starts with [3, 7, 2, 5]. What is the array just after inserting 2 into the sorted prefix? | [2, 3, 7, 5] | Visual |
| rows[91] | Sorting | Quicksort always chooses the last element as pivot. What is the running time on already ascending distinct keys? | Θ(n²) | Text |
| rows[92] | Hash tables | Use h(k) = k mod 7 and linear probing. Insert 12, 19, then 26 into an empty table. Where does 26 land? | Index 0 | Visual |
| rows[93] | Hash tables | A search probes a deleted slot before reaching the key’s current position. How should it handle the deleted slot? | Continue probing | Visual |
| rows[94] | Trees | Root A has left child B and right child C. B has only a right child D. What is the postorder traversal? | D, B, C, A | Text |
| rows[95] | Trees | A binary tree stores its root at array index 0. Which index is the parent of a node at index 8? | 3 | Visual |
| rows[96] | BST | Delete root 20 by using its inorder successor. Its right subtree is rooted at 32, with left child 25, and 25 has right child 28. What replaces 32’s left link? | 28 | Text |
| rows[97] | BST | Insert distinct keys 2, 4, 6, 8 into an ordinary BST in that order. How many keys are compared when searching for 8? | 4 | Text |
| rows[98] | Heaps | Insert 2 into the min-heap [3, 7, 5, 11, 9]. What is the resulting array? | [2, 7, 3, 11, 9, 5] | Visual |
| rows[99] | Heaps | Remove the minimum from [2, 6, 4, 9, 8, 7]. What is the resulting min-heap array? | [4, 6, 7, 9, 8] | Visual |
| rows[100] | Huffman | Given symbol weights 1, 1, 3, and 5, what is the total number of bits for an optimal Huffman encoding of those occurrences? | 17 | Visual |
| rows[101] | Huffman | A prefix code assigns A = 0, B = 10, C = 110, and D = 111. What happens when you try to decode 0110? | It decodes to AC | Visual |
| rows[102] | Graph traversal | Undirected edges are A–B, A–C, B–D, and C–E. BFS starts at A and inspects neighbors alphabetically. What is the visit order? | A, B, C, D, E | Visual |
| rows[103] | Graph traversal | Which representation uses Θ(V + E) space for a sparse graph and lets you iterate directly over each vertex’s neighbors? | Adjacency lists | Text |
| rows[104] | Minimum spanning trees | Undirected edges are A–B(1), A–C(3), B–C(2), C–D(4), B–D(6). What is the total weight of the MST? | 7 | Visual |
| rows[105] | Minimum spanning trees | Prim starts at A with edges A–B(1), A–C(3), B–C(2), C–D(4), B–D(6). Which edge does it take second? | B–C | Visual |
| rows[106] | Minimum spanning trees | Kruskal has accepted A–B(1) and B–C(2). The next sorted edge is A–C(3). What happens? | Skip A–C because A and C are already connected | Text |
| rows[107] | Shortest paths | Directed edges are S→A(7), S→B(2), B→A(1), A→G(3), B→G(8). What is the shortest path from S to G? | S→B→A→G, cost 6 | Text |
| rows[108] | Shortest paths | In Dijkstra, d(B) = 2 and d(A) = 7. Relaxing B→A with weight 1 changes A’s distance and predecessor to what? | Distance 3, predecessor B | Visual |
| rows[109] | Shortest paths | Why can a negative edge make Dijkstra’s algorithm give an incorrect result? | A vertex marked final might still be improved later | Text |
| rows[110] | A* | A* has two frontier entries. X has g = 7 and h = 0. Y has g = 3 and h = 2. What is expanded next? | Y, with f = 5 | Text |
| rows[111] | A* | An edge A→B costs 4. If h(A) = 7, what is the smallest h(B) that satisfies consistency on this edge? | 3 | Text |
| rows[112] | AVL trees | Insert 30, 10, 20 into an empty AVL tree. Which rotations repair the first imbalance? | Left at 10, then right at 30 | Text |
| rows[113] | AVL trees | Insert 10, 30, 20 into an empty AVL tree. What is the root after rebalancing? | 20 | Visual |
| rows[114] | AVL trees | A node has left height 1 and right height 3. With balance defined as left height minus right height, what is its balance factor? | −2 | Text |
| rows[115] | Skip lists | You are at key 10 on an upper skip-list level. The next key on that level is 30. You seek key 24. What is your next move? | Drop down from 10 | Text |
| rows[116] | Skip lists | With independent fair-coin promotions, what are the expected and worst-case search times in a standard skip list? | Expected O(log n), worst-case O(n) | Text |
| rows[117] | B-trees | A B-tree root holds [20]. Its right leaf overflows to [24, 28, 35] and the median is promoted. What are the root’s keys afterward? | [20, 28] | Visual |
| rows[118] | B-trees | A B-tree node has three keys. If it is an internal node, how many children does it have? | 4 | Text |
| rows[119] | B+ trees | A B+ root separator is 15, the smallest key in the right leaf. Where do you retrieve the record for key 15? | The right leaf | Text |
| rows[120] | B+ trees | Linked leaves are [3, 6] → [9, 12] → [15, 18]. Which keys are returned by the inclusive range [6, 15]? | 6, 9, 12, 15 | Text |
| rows[121] | P vs. NP | A proposed certificate for Hamiltonian cycle lists the vertices in order. What must the verifier check? | Every vertex appears exactly once and all consecutive pairs, including last to first, are edges | Text |
| rows[122] | P vs. NP | To prove problem X is NP-hard using a known NP-complete problem Y, which direction should the polynomial-time reduction go? | From Y to X | Text |
| rows[123] | Big O | How many times does count increase when n = 10? | 4 | Text |
| rows[124] | Big O | Each pass scans the current array and discards half of it. Starting with 16 items, passes scan 16, 8, 4, 2, and 1 items. What is the tight total time for n items? | Θ(n) | Text |
| rows[125] | Big O | The code calls work once per inner iteration. How many times does it call work when n = 6? | 15 | Text |
| rows[126] | Sorting | Run one left-to-right bubble-sort pass on [4, 1, 3, 2]. What does the array look like at the end of that pass? | [1, 3, 2, 4] | Visual |
| rows[127] | Sorting | Merge [2, 7, 9] and [1, 5, 8] in ascending order. Immediately after emitting 1, 2, 5, how many elements remain in each input? | Two on the left, one on the right | Visual |
| rows[128] | Sorting | A stable sort orders (7,A), (4,B), (7,C), (4,D) by number, ascending. What is the resulting order of the letters? | B, D, A, C | Text |
| rows[129] | Linked lists | A points to B and B points to C. Variable p points to A. After this code, what list is reachable from p? | A → C | Text |
| rows[130] | Linked lists | A singly linked list tracks both head and tail. After removing its only node, what must they point to? | Both to NULL | Text |
| rows[131] | Linked lists | To reverse A → B → C in place, you are at B and have already reversed A. What must you save before setting B.next to A? | B’s original next pointer to C | Text |
| rows[132] | Linked lists | A doubly linked list contains A ↔ B ↔ C. Which links must change to unlink B? | A.next becomes C and C.prev becomes A | Text |
| rows[133] | Linked lists | A singly linked list has a tail pointer. Which operation can still require scanning the whole list? | Remove the tail | Text |
| rows[134] | Stacks and queues | Enqueue A, B, C into an empty queue, dequeue once, and enqueue D. What do the next two dequeues return? | B, C | Visual |
| rows[135] | Stacks and queues | A capacity-6 circular queue has front = 4 and count = 3. Front indexes the first item. After two removals and one insertion, what are front and count? | front = 0, count = 2 | Text |
| rows[136] | Stacks and queues | Evaluate the postfix expression 12 4 2 × −. | 4 | Visual |
| rows[137] | Stacks and queues | An array stack uses top as the last item index. If top starts at 2, what is top after a pop, two pushes, and another pop? | 2 | Text |
| rows[138] | Recursion | What value does f(6) return? | 12 | Text |
| rows[139] | Recursion | A function calls itself twice with n − 1 until n = 0. Starting at n = 3, how many calls occur in total, including the first call and the base cases? | 15 | Text |
| rows[140] | Recursion | For a call with n = 3, when is the base case reached and the first output produced? | Base case first, then the first output | Text |
| rows[141] | Trees | Root R has left child A and right child B. A has right child C, and B has left child D. What is the postorder traversal? | C, A, D, B, R | Text |
| rows[142] | Trees | A binary tree has 7 nodes. What is the smallest possible height measured in edges? | 2 | Text |
| rows[143] | Trees | A full binary tree has 5 internal nodes, each with two children. How many leaves does it have? | 6 | Visual |
| rows[144] | Huffman | A prefix code uses A = 0, B = 10, C = 110, and D = 111. Decode 110010111. | CABD | Visual |
| rows[145] | Huffman | Symbols A, B, C, D have frequencies 2, 3, 7, 11. Huffman first merges A and B. Which weights are merged on the next step? | 5 and 7 | Visual |
| rows[146] | Huffman | A occurs 8 times, B 4, and C 2. Their prefix codes have lengths 1, 2, and 2 respectively. How many bits encode all 14 symbols, excluding the codebook? | 20 | Visual |
| rows[147] | Sets | A = {1, 3, 5, 7} and B = {3, 4, 5, 8}. What is A Δ B? | {1, 4, 7, 8} | Text |
| rows[148] | Sets | A has 12 items, B has 9, and the union has 16. How many items are in both? | 5 | Text |
| rows[149] | Sets | U = {1, 2, 3, 4, 5, 6}, A = {1, 2, 5}, and B = {2, 4, 6}. What is U minus (A ∪ B)? | {3} | Text |
| rows[150] | Sets | A = {1, 2, 4}, B = {2, 3, 4}, and C = {4, 5}. What is (A ∩ B) ∪ C? | {2, 4, 5} | Text |
| rows[151] | Sets | A = {2, 4, 6} and B = {4, 6, 8, 10}. Which operation gives {8, 10}? | B minus A | Text |
| rows[152] | Sets | Every member of A belongs to B. A has 4 members and B has 7. How big is their symmetric difference? | 3 | Text |
| rows[153] | Graphs | An undirected graph has 9 vertices in 3 connected components. How many edges does a spanning forest with one tree per component have? | 6 | Text |
| rows[154] | Graphs | An undirected graph has edges A–B, B–C, C–A, and C–D. Which single edge disconnects the graph if removed? | C–D | Text |
| rows[155] | Graphs | A simple undirected graph has degrees 3, 3, 2, 2, 2. How many edges does it have? | 6 | Text |
| rows[156] | Graphs | A connected undirected graph has 6 vertices and 6 edges. What follows? | It contains a cycle | Text |
| rows[157] | AVL trees | Insert 30, 10, 20 into an empty AVL tree. Which key becomes the root after rebalancing? | 20 | Visual |
| rows[158] | AVL trees | Define balance factor as left height minus right height. A node has left height 1 and right height 3. Its right child is right-heavy. Which rotation repairs this right-right imbalance? | A single left rotation at the node | Text |
| rows[159] | AVL trees | A node has left height 2 and right height 3. Deleting a leaf reduces the left height to 1 while the right height stays 3. What is the new balance factor, left minus right? | −2 | Text |
| rows[160] | Skip lists | The top level has keys 10 → 30 → 60. You are searching for 48 and have reached 30. What is the next move? | Drop down from 30 | Text |
| rows[161] | Skip lists | Promotion succeeds on two consecutive coin flips and then fails. Counting the base level, how many levels contain the new node? | 3 | Text |
| rows[162] | Skip lists | Every node in a skip list lands only on the base level. What is the worst-case time to search for a key larger than all n stored keys? | Θ(n) | Text |
| rows[163] | Skip lists | Two levels of a skip list contain key 18. After deleting 18 from the base level, what must happen at the upper level? | Unlink 18 there too | Text |
| rows[164] | Skip lists | At the base level, a search has reached 20 and the next key is 27. What is the result of searching for 24? | 24 is absent | Text |
| rows[165] | B-trees | A B-tree internal node has keys [12, 30, 48]. Number its children 0 through 3 from left to right. Which child can contain 44? | Child 2 | Visual |
| rows[166] | B-trees | A B-tree permits at most 2 keys per node. Insert 15 into a leaf containing [10, 20]. When that leaf splits, which key moves up? | 15 | Visual |
| rows[167] | B-trees | In a B-tree of order 5, where order means maximum children, what is the maximum number of keys in a node? | 4 | Visual |
| rows[168] | Hash tables | Use a table of size 11 and h(k) = k mod 11. Slots 2 and 3 are occupied. When inserting 13 with quadratic probes (h + i²) mod 11, starting at i = 0, what is the next index after those two collisions? | 6 | Visual |
| rows[169] | Hash tables | A chained hash table has 24 keys in 8 buckets. What is its load factor? | 3 | Visual |
| rows[170] | Hash tables | With double hashing, the home index is 6 in a table of size 7 and the probe step is 3. If 6 and the next probe are occupied, which index is probed third? | 5 | Visual |
| rows[171] | Hash tables | A table of size 10 uses a double-hash step of 4. Starting at index 1, how many distinct slots are visited before a repeat? | 5 | Visual |
| rows[172] | Hash tables | A separate-chaining table of size 5 uses h(k) = k mod 5. Insert 7, 12, and 8. How many keys are in bucket 2? | 2 | Visual |
| rows[173] | Heaps | Insert 2 into the min-heap array [3, 6, 5, 9, 8]. What is the array after sifting up? | [2, 6, 3, 9, 8, 5] | Visual |
| rows[174] | Heaps | Remove the maximum from [12, 9, 10, 4, 6, 8], a max heap. After moving the last item to the root and sifting down, what is the heap? | [10, 9, 8, 4, 6] | Visual |
| rows[175] | Heaps | Which array is a valid min heap with zero-based indexing? | [1, 4, 2, 8, 5, 3] | Text |
| rows[176] | Heaps | A zero-based min heap is [2, 6, 4, 9, 8, 7]. Decrease the key at index 4 from 8 to 1, then restore the heap. What is the new array? | [1, 2, 4, 9, 6, 7] | Visual |
| rows[177] | Heaps | In a zero-based heap array of length 9, what is the last index that has a child? | 3 | Visual |
| rows[178] | Graph traversal | BFS starts at A on the undirected edges A–B, A–C, B–D, C–E, D–F. Neighbors are considered alphabetically. What is the visit order? | A, B, C, D, E, F | Text |
| rows[179] | Graph traversal | Recursive DFS starts at A on the undirected edges A–B, A–C, B–D, C–E, and D–E. Neighbors are considered alphabetically. What is the discovery order? | A, B, D, E, C | Visual |
| rows[180] | Graph traversal | BFS has already enqueued D from B. While visiting C, it finds another edge to D. What should it do if vertices are marked on enqueue? | Leave D where it is in the queue | Text |
| rows[181] | Graph traversal | You need all connected components of an undirected graph. BFS from A finishes with some vertices still unvisited. What should you do next? | Start another BFS at any unvisited vertex | Text |
| rows[182] | Minimum spanning trees | Undirected edges are A–B (2), A–C (5), B–C (3), B–D (6), C–D (4). What is the minimum spanning tree weight? | 9 | Visual |
| rows[183] | Minimum spanning trees | Prim’s tree currently contains A and B. Available edges are A–B (1), A–C (7), B–D (4), and C–D (2). Which edge is added next? | B–D | Visual |
| rows[184] | Minimum spanning trees | In a cycle with edge weights 1, 4, 6, and 6, which deletion leaves a minimum spanning tree? | Delete either edge of weight 6 | Text |
| rows[185] | Shortest paths | Edges are A–B (6), A–C (2), C–B (1), C–D (7), B–D (2), undirected. What shortest path goes from A to D? | A → C → B → D | Text |
| rows[186] | Shortest paths | A relaxation considers U → V with weight 4. The current distances are d(U) = 7 and d(V) = 9. What changes? | Neither V’s distance nor its predecessor | Visual |
| rows[187] | Shortest paths | Directed edges are S → A (2), S → B (5), and B → A (−6). Why can standard Dijkstra get A wrong? | A may be finalized before the later path through B lowers its distance | Text |
| rows[188] | A* | A* has three open nodes: A has g = 3, h = 6; B has g = 5, h = 2; C has g = 2, h = 6. Which is expanded next? | B | Text |
| rows[189] | A* | The true cheapest costs to the goal from A, B, C are 6, 2, 4. Which set of estimates is admissible for all three nodes? | h(A) = 6, h(B) = 1, h(C) = 4 | Text |
| rows[190] | A* | A directed edge A → B costs 2 and h(B) = 4. What is the largest value of h(A) allowed by consistency on this edge? | 6 | Text |
| rows[191] | B+ trees | A B+ leaf splits into left keys [2, 4] and right keys [6, 8]. The parent uses the smallest key of each right child as its separator. What happens to 6? | A copy goes to the parent and 6 remains in the right leaf | Text |
| rows[192] | B+ trees | Leaves are [3, 7] → [10, 14] → [18, 22]. Which keys are at least 7 and less than 18? | 7, 10, 14 | Text |
| rows[193] | B+ trees | A range query has located its first matching leaf. What does it use to scan subsequent leaves in order? | The leaf-to-leaf next pointers | Text |
| rows[194] | BST | Insert 9, 4, 13, 6, 5 into an empty unbalanced BST. What search path reaches 5? | 9 → 4 → 6 → 5 | Text |
| rows[195] | BST | Delete a BST node with key 20 using its inorder successor. Its right subtree contains root 32 with left child 27 and right child 40. What replaces 20? | 27 | Text |
| rows[196] | BST | What is the height in edges after inserting 2, 5, 8, 11 into an empty ordinary BST, without rebalancing? | 3 | Text |
| rows[197] | P vs. NP | A solver for one NP-complete decision problem is proved to run in polynomial time. What follows? | P = NP | Text |
| rows[198] | P vs. NP | A poly-time reduction converts problem X into problem Y, and Y already has a poly-time solver. What can you conclude? | X is in P | Text |
| rows[199] | P vs. NP | For the decision version of Vertex Cover, what does a certificate claiming “yes” for input (G, k) need to provide? | At most k vertices incident to every edge | Text |
| rows[200] | Hash tables | Size 7 with linear probing. Insert 6, 13, 20 in that order. Where does 20 land? | Slot 1 | Visual |
| rows[201] | Hash tables | Size 7 with linear probing. Slots 6, 0, and 1 hold 6, 13, and 20. After deleting 6, which slots are checked to find 20? | 6, 0, 1 | Visual |
| rows[202] | Hash tables | Size 7 with linear probing. Slot 6 is DEL, slot 0 holds 13, and slot 1 is never used. How do you insert 20 without allowing duplicates? | Check 6, 0, 1, then insert in 6 | Visual |
| rows[203] | Hash tables | Quadratic probing uses (h + i²) % 7 with home slot 6. Write the slots checked for i = 0, 1, 2. | 6, 0, 3 | Visual |
| rows[204] | Hash tables | Size 7 uses double hashing with H(k) = k % 7 and H2(k) = 5 − (k % 5). Which slot is probe i = 2 for key 13? | Slot 3 | Visual |
| rows[205] | Hash tables | Bucket 3 uses separate chaining and holds 10 → 17 → 24 → NULL. What remains after deleting 17? | 10 → 24 → NULL | Visual |
| rows[206] | Hash tables | An open-addressed search probes DEL, then an occupied slot with a different key, then a never-used slot. Where does it stop? | At the never-used slot | Visual |
| rows[207] | Hash tables | Size 7, key 25. What is the home slot? | 4 | Visual |
| rows[208] | Hash tables | Size 7, key 14. What is the home slot? | 0 | Visual |
| rows[209] | Hash tables | Size 10, key 47. What is the home slot? | 7 | Visual |
| rows[210] | Hash tables | Size 10, linear probing. Insert 23 into an empty table. Which slot takes it? | Slot 3 | Visual |
| rows[211] | Hash tables | Size 10, linear probing. Slot 3 holds 23. Insert 43. Which slots do you try? | 3, 4 | Visual |
| rows[212] | Hash tables | Size 10, linear probing. Insert 23, 43, 13, 33 in that order. What is in slots 3 through 6? | 23, 43, 13, 33 | Visual |
| rows[213] | Hash tables | Size 7, quadratic probing. Home is 2. Which slots do probes i = 0, 1, 2 check? | 2, 3, 6 | Visual |
| rows[214] | Hash tables | Size 7, quadratic probing. Insert 6, 13, 20 into an empty table. Where does 20 land? | Slot 3 | Visual |
| rows[215] | Hash tables | Size 11, double hashing. What are h1 and h2 for key 29? | h1 = 7, h2 = 6 | Visual |
| rows[216] | Hash tables | Size 11, double hashing. Slot 7 holds 18 and slot 2 holds 24. Insert 29. What is its first empty slot? | Slot 8 | Visual |
| rows[217] | Hash tables | Size 10, linear probing. Slots 3 and 4 hold 23 and 43. Search for 43. What happens? | FOUND at slot 4 | Visual |
| rows[218] | Hash tables | Size 10, linear probing. Slots 3 and 4 hold 23 and 43. Slot 5 has never been used. Search for 13. Where does it stop? | NOT FOUND at slot 5 | Visual |
| rows[219] | Hash tables | Size 10, linear probing. Slot 3 holds 23 and slot 4 holds 43. Why does setting slot 3 to EMPTY after deleting 23 break search for 43? | Search stops at slot 3 | Visual |
| rows[220] | Hash tables | After deleting 23, slot 3 is marked DELETED. Slot 4 still holds 43. What should search for 43 do at slot 3? | Keep probing | Visual |
| rows[221] | Hash tables | A table has 10 slots. Four hold live keys, two are marked DELETED, and the rest are empty. What is the load factor for live keys? | 0.4 | Visual |
| rows[222] | Hash tables | Size 10, h(key) = (key * 2) % 10. Where does key 11 start? | Slot 2 | Visual |
| rows[223] | Hash tables | Size 10, h(key) = (key * 3) % 10. Which pair starts in the same slot? | 1 and 11 | Visual |
| rows[224] | Hash tables | Size 10, h(key) = (key * 2) % 10. Insert 1, 11, 21 with linear probing. Where does 21 land? | Slot 4 | Visual |
| rows[225] | Hash tables | Size 10, h(key) = (key * 3) % 10. Insert 1, 11, 21, 31 with quadratic probing. Where does 31 land? | Slot 2 | Visual |
| rows[226] | Hash tables | Size 10, h1(key) = (key * 2) % 10 and h2(key) = (key * 3) % 10. What are 11's home and step? | Home 2, step 3 | Visual |
| rows[227] | Hash tables | Use h1 = (key * 2) % 10 and h2 = (key * 3) % 10. Double-hash 1, 11, 21, 31 into an empty size-10 table. Where does 31 land? | Slot 1 | Visual |
| rows[228] | Hash tables | Size 10, double hashing. For key 20, h2 = (20 * 3) % 10 = 0. What happens if its home is taken? | Every probe returns to its home | Visual |
| rows[229] | Hash tables | Size 10, double hashing. Home is 4 and step is 6. How many distinct slots can this key reach before repeating? | 5 | Visual |
| rows[230] | Hash tables | Double hashing uses size 10, h1 = (key * 2) % 10 and h2 = (key * 3) % 10. Slots 2 and 8 hold 1 and 21. Slot 5 is DELETED. Where does a search for 21 stop? | FOUND at slot 8 | Visual |
| rows[231] | Hash tables | Size 10, home 2 and step 3. A search checks slot 2 (occupied), slot 5 (DELETED), then slot 8 (never used). Where does it stop? | NOT FOUND at slot 8 | Visual |
| rows[232] | Hash tables | Keys are fixed at {1, 4, 6}. Which function is perfect for this set in a size-10 table? | key % 10 | Visual |
| rows[233] | Hash tables | A key can be reached only after four collisions during insertion. How many probes did the insertion use? | 5 | Visual |
| rows[234] | Hash tables | For n keys in a hash table, which statement about lookup cost is correct? | Expected O(1) with good hashing and controlled load; worst case O(n) | Text |
| rows[235] | Trees | Read this tree in inorder. Which sequence is right? | 10, 20, 30, 40, 50, 60 | Text |
| rows[236] | Trees | Read this tree in preorder. Which sequence is right? | 40, 20, 10, 30, 60, 50 | Text |
| rows[237] | Trees | Read this tree in postorder. What are the last two visits? | 60, 40 | Text |
| rows[238] | BST | Is this a valid BST with distinct keys? | Yes | Text |
| rows[239] | BST | This tree is not a valid BST. Which key breaks an ancestor's rule? | 45 | Text |
| rows[240] | BST | Insert 30 into this BST. Which link do you fill? | 20's right link | Text |
| rows[241] | BST | Delete leaf 10 from this BST. Which link changes? | 20's left link becomes NULL | Text |
| rows[242] | BST | Delete 20 from this BST. What replaces it? | 10 | Text |
| rows[243] | BST | Delete root 40. Use the inorder successor. Which key becomes the new root? | 50 | Visual |
| rows[244] | Big O | How many times does work() run? | 0 | Visual |
| rows[245] | Big O | For n &gt;= 0, what is the tight running time of this whole snippet? | Θ(1) | Visual |
| rows[246] | Big O | How many times does work() run here? | 1 | Visual |
| rows[247] | Big O | The array has n elements, and n is at least 1. What is the tight running time of reading its last element? | Θ(1) | Text |
| rows[248] | Big O | For an array with n elements, what is the tight running time? | Θ(n) | Text |
| rows[249] | Big O | Which values of i reach work(i)? | 1, 2, 4, 8, 16 | Visual |
| rows[250] | Big O | For n &gt;= 2, what is the tight running time if work() is constant time? | Θ(log n) | Visual |
| rows[251] | Big O | Starting at k = 20, which values are passed to work(k)? | 20, 10, 5, 2 | Visual |
| rows[252] | Big O | For n &gt; 0, what is the tight running time if work() is constant time? | Θ(n) | Visual |
| rows[253] | Big O | What is the tight running time if work() is constant time? | Θ(n) | Text |
| rows[254] | Big O | For n = 5, how many times is work() called? | 10 | Visual |
| rows[255] | Big O | For n &gt;= 2, what is the tight running time if work() is constant time? | Θ(n log n) | Text |
| rows[256] | Big O | The flag can be true or false. What is the tight worst-case time when work() is constant time? | Θ(n) | Text |
| rows[257] | Big O | Assume n &gt; 0. What is the tight running time for this input condition? | Θ(1) | Text |
| rows[258] | Stacks and queues | Put 7, 4, and 9 into an empty stack and an empty queue in that order. What comes out first from each? | Stack: 9. Queue: 7. | Text |
| rows[259] | Stacks and queues | The stack starts empty. What prints? | 8 6 3 | Visual |
| rows[260] | Stacks and queues | The stack starts empty. peek() reads the top without removing it. What prints? | 12 12 4 | Visual |
| rows[261] | Stacks and queues | Treat top as the array index of the last stack item. What prints? | 9 12 4 | Visual |
| rows[262] | Stacks and queues | The stack starts empty. After these calls, what remains from bottom to top? | 3, 6 | Visual |
| rows[263] | Stacks and queues | With top = -1 and a size-4 array stack, which test prevents a pop from reading outside the array? | if (top &lt; 0) | Text |
| rows[264] | Stacks and queues | The queue starts empty. What prints? | 6 2 8 | Visual |
| rows[265] | Stacks and queues | The queue starts empty. frontValue() reads without removing. What prints? | 31 31 46 | Visual |
| rows[266] | Stacks and queues | A circular queue has capacity 5. Slots 3 and 4 hold 70 and 80, with front = 3 and back = 4. Enqueue 20. Where does it go, and what is still at the front? | Slot 0; front value 70 | Text |
| rows[267] | Stacks and queues | A size-4 circular queue starts with front = 3 and two items, 42 at index 3 and 17 at index 0. What prints? | 42 17 | Visual |
| rows[268] | Stacks and queues | A circular queue of capacity 4 has count = 4. What should enqueue do before changing back? | Report full | Text |
| rows[269] | Stacks and queues | Both structures start empty. What prints? | 30 20 40 | Visual |
| rows[270] | Stacks and queues | The queue starts with 2 at the front and 9 at the back. The stack starts empty. What prints? | 9 2 | Visual |
| rows[271] | AVL trees | What is the worst-case search time in a valid AVL tree with n keys? | O(log n) | Text |
| rows[272] | AVL trees | Use balance factor = left height minus right height. The heights are 2 and 3. What does that mean? | Balance is -1, so this node is balanced | Text |
| rows[273] | AVL trees | After insertion, you walk from the new leaf toward the root. Which ancestor do you repair first? | The first one with a subtree height difference greater than 1 | Text |
| rows[274] | AVL trees | A key was just inserted. The root 50 is now unbalanced. Which rotation fixes this tree? | Right at 50 | Text |
| rows[275] | AVL trees | A key was just inserted. The root 20 is now unbalanced. Which rotation fixes this tree? | Left at 20 | Text |
| rows[276] | AVL trees | A key was just inserted. Fix the imbalance at root 50. Which rotations come in order? | Left at 20, then right at 50 | Text |
| rows[277] | AVL trees | A key was just inserted. Fix the imbalance at root 15. Which rotations come in order? | Right at 45, then left at 15 | Text |
| rows[278] | AVL trees | After deletion, an unbalanced node has balance +2 and its left child has balance 0. Which fix applies here? | One right rotation at the unbalanced node | Text |
| rows[279] | AVL trees | In a valid AVL tree, you are searching for 26. The current node is 30. What happens next? | Follow the left child without rotating | Text |
| rows[280] | Graphs | A directed graph has only P → Q and R → Q. Which move can you make in one step? | R to Q | Text |
| rows[281] | Graphs | A digraph has only G → H, H → J, and J → K. Can J reach G? | No | Text |
| rows[282] | Graph traversal | You want the route with the fewest edges from a start vertex in an unweighted graph. Which search should you use? | BFS | Text |
| rows[283] | Shortest paths | Dijkstra starts at A. The edges are A to B (6), A to C (2), and C to B (1). After finalizing C, what distance should you write for B? | 3 | Visual |
| rows[284] | Minimum spanning trees | A connected undirected graph has 9 vertices and 14 edges. How many edges are in any spanning tree of this graph? | 8 | Text |
| rows[285] | Minimum spanning trees | Prim has already added A and B. The unused edges are A to C (7), B to D (4), and C to D (1). Which edge does Prim add next? | B to D (4) | Visual |
| rows[286] | Minimum spanning trees | Kruskal has added P to Q and Q to R. The next cheapest edge is P to R. What should it do? | Skip P to R | Text |
| rows[287] | Shortest paths | The same weighted graph shows roads between towns. You only care about the cheapest route from one town to another. Which method fits when all weights are nonnegative? | Dijkstra | Text |
| rows[288] | A* | Standard A* uses h = 0 and stops when the goal is removed from its queue. The directed edges are S to G (3), S to B (7), and B to G (-6). What happens? | It returns 3 even though the shortest cost is 1 | Text |
| rows[289] | B-trees | In this course, order means the most children a B-tree node can have. For order 6, how many keys fit in one node? | 5 | Visual |
| rows[290] | B-trees | A B-tree root holds [18, 41]. Its middle leaf holds [24, 35] and has room for one more key. Where does 30 land? | Middle leaf: [24, 30, 35] | Text |
| rows[291] | B-trees | A B-tree leaf can hold three keys. It temporarily contains [12, 18, 24, 31]. The split rule in this question promotes the lower of the two middle keys. Which key goes up? | 18 | Visual |
| rows[292] | B-trees | What can you say with confidence about the B in B-tree? | There is no confirmed expansion | Text |
| rows[293] | Skip lists | A skip list promotes a node one level for each heads on a fair coin. What is the chance that a new node reaches at least two levels above the base? | 1/4 | Text |
| rows[294] | Skip lists | With independent fair-coin promotions, which pair gives the expected and worst-case search costs for n keys? | Expected O(log n), worst-case O(n) | Text |
| rows[295] | Heaps | Which pair of rules describes a binary min-heap? | Complete shape and every parent is at most each child | Text |
| rows[296] | Heaps | When sifting down, the current value is 16. Its children are 7 on the left and 4 on the right. What should you do first in a min-heap? | Swap 16 with 4 | Visual |
| rows[297] | P vs. NP | Someone gives you a polynomial-time algorithm for a yes-or-no problem. Which conclusion follows? | The problem is in both P and NP | Text |
| rows[298] | P vs. NP | Is the SAT formula (x OR y) AND (NOT x OR y) satisfiable? | Yes. Set y to true. | Text |
| rows[299] | Recursion | What prints when trace(2) runs? | 2 1 0 1 2 | Text |
| rows[300] | Recursion | What does steps(9) return in C? | 3 | Text |
| rows[301] | Huffman | The remaining Huffman nodes have weights 6, 8, and 12. After the next merge, what weights remain? | 12 and 14 | Visual |
| rows[302] | Huffman | Use left = 0 and right = 1. A leaf is reached by going right, left, right from the root. What is its code? | 101 | Text |
| rows[303] | Sets | A = {2, 5, 8} and B = {5, 7, 8, 9}. What is A minus B? | {2} | Text |
| rows[304] | Sets | A and B each contain 6 items. Exactly 2 items are in both. How many distinct items are in their union? | 10 | Text |
| rows[305] | B+ trees | A B+ leaf splits into [5, 9] and [12, 16]. Use the first key of the right leaf as the separator. Where is 12 afterward? | In the parent as a separator and in the right leaf as a data key | Text |
| rows[306] | B+ trees | Linked B+ leaves hold [4, 7], [11, 15], and [19, 23]. Which keys are in the inclusive range 7 through 19? | 7, 11, 15, 19 | Text |
| drawExercises[0] | Hash tables: Linear probing | Hash tables: Linear probing | See source exercise | Visual |
| drawExercises[1] | Hash tables: Quadratic probing | Hash tables: Quadratic probing | See source exercise | Visual |
| drawExercises[2] | Hash tables: Double hashing | Hash tables: Double hashing | See source exercise | Visual |
| drawExercises[3] | Linked lists: Insert a node | Start with HEAD → 12 → 30 → NULL. Insert 21 after 12. | See source exercise | Visual |
| drawExercises[4] | Linked lists: Delete a node | Start with HEAD → 12 → 21 → 30 → NULL. Delete 21. | See source exercise | Visual |
| drawExercises[5] | Hash tables: Linear probing with key * 2 | Hash tables: Linear probing with key * 2 | See source exercise | Visual |
| drawExercises[6] | Hash tables: Quadratic probing with key * 3 | Hash tables: Quadratic probing with key * 3 | See source exercise | Visual |
| drawExercises[7] | Hash tables: Double hashing with key * 3 step | Hash tables: Double hashing with key * 3 step | See source exercise | Visual |
| drawExercises[8] | Hash tables: Double hashing with a repeating path | Hash tables: Double hashing with a repeating path | See source exercise | Visual |
| drawExercises[9] | Trees: Inorder | Write the inorder traversal of this tree. | See source exercise | Visual |
| drawExercises[10] | Trees: Preorder | Write the preorder traversal of this tree. | See source exercise | Visual |
| drawExercises[11] | Trees: Postorder | Write the postorder traversal of this tree. | See source exercise | Visual |
| drawExercises[12] | Trees: Valid BST check | Is this a valid BST? Enter 1 for yes or 0 for no. If invalid, write the key that breaks the rule. | See source exercise | Visual |
| drawExercises[13] | Trees: Find the BST violation | Is this a valid BST? Enter 1 for yes or 0 for no. If invalid, write the key that breaks the rule. | See source exercise | Visual |
| drawExercises[14] | Trees: BST insert | Insert 30 into this BST. Draw the tree after insertion. | See source exercise | Visual |
| drawExercises[15] | Trees: BST delete a leaf | Delete leaf 10. Draw the resulting tree. | See source exercise | Visual |
| drawExercises[16] | Trees: BST delete with one child | Delete 20, which has one child. Draw the resulting tree. | See source exercise | Visual |
| drawExercises[17] | Trees: BST delete with two children | Delete 40 using its inorder successor. Draw the resulting tree. | See source exercise | Visual |
| drawExercises[18] | Graphs: BFS order | Start BFS at A. Add unvisited neighbors to the queue in alphabetical order. | See source exercise | Visual |
| drawExercises[19] | Graphs: DFS order | Start recursive DFS at A. Follow unvisited neighbors in alphabetical order. | See source exercise | Visual |
| drawExercises[20] | Graphs: Dijkstra distances | Run Dijkstra from A. Fill the final shortest distance from A to each vertex. | See source exercise | Visual |
| drawExercises[21] | Heaps: Insert into a min-heap | Insert 3 into the min-heap shown. Fill the tree after sifting up. | See source exercise | Visual |
| drawExercises[22] | Heaps: Remove the minimum | Remove the minimum from the heap shown. Fill the tree after sifting down. | See source exercise | Visual |
| drawExercises[23] | Sorting: Bubble pass | Start with [7, 3, 8, 2, 5]. Run one bubble-sort pass from left to right. | See source exercise | Visual |
| drawExercises[24] | Sorting: Insertion step | Start with [2, 6, 9, 4, 8]. The first three values are already sorted. Insert 4 into that sorted part. | See source exercise | Visual |
| drawExercises[25] | Sorting: Merge two runs | Merge [2, 7, 12] and [1, 7, 10]. For equal values, take the one from the left run first. | See source exercise | Visual |
| drawExercises[26] | Sorting: Quick sort partition | Start with [8, 2, 6, 4, 5]. Use the last value, 5, as the pivot. Scan left to right and swap every value at most 5 into the next slot on the left. Then swap the pivot into the first slot after that group. | See source exercise | Visual |
| drawExercises[27] | Linked lists: Insert at the front | Start with HEAD → 14 → 26 → NULL. Insert 9 at the front. | See source exercise | Visual |
| drawExercises[28] | Linked lists: Insert at the back | Start with HEAD → 15 → 23 → NULL. A tail pointer points to 23. Append 31. | See source exercise | Visual |
| drawExercises[29] | Linked lists: Reverse a list | Start with HEAD → 5 → 12 → 28 → NULL. Reverse the links in place. | See source exercise | Visual |
| drawExercises[30] | Linked lists: Append in a circular list | HEAD points to 3, and the list goes 3 → 6 → 3. Append 8 after 6, keeping the list circular. | See source exercise | Visual |
| drawExercises[31] | Huffman: Build a tree | Build a Huffman tree for A = 3, B = 4, C = 5, D = 6. Each time, merge the two lightest nodes. Put the lighter node on the left. | See source exercise | Visual |
| speedQuestions[0] | Linked lists | To insert a new node just after prev, which pointer updates are needed? Select all that apply. | newNode-&gt;next = prev-&gt;next / prev-&gt;next = newNode | Text |
| speedQuestions[1] | Hash tables | With open addressing, which events make a search stop? Select all that apply. | The key matches / The slot has never been used / The probe limit is reached | Text |
| speedQuestions[2] | Stacks and queues | A queue removes the oldest item still in the queue. | True | Text |
| speedQuestions[3] | Trees | An inorder traversal of a BST with distinct keys visits them in descending order. | False | Text |
| avlMulti[0] | AVL trees | Select all left and right height pairs that are balanced at this node. | Left 3, right 2 / Left 2, right 2 / Left 0, right 0 | Text |
| avlMulti[1] | AVL trees | After insertion, which cases use just one rotation at the first unbalanced node? Select all that apply. | Left-Left / Right-Right | Text |
| avlMulti[2] | AVL trees | Select all correct first steps for a double rotation. | For Left-Right, rotate left at the left child / For Right-Left, rotate right at the right child | Text |
| avlMulti[3] | AVL trees | Select all statements that are true about AVL search and rotations. | A search follows one path using BST comparisons / A rotation preserves the inorder order of the keys / The worst-case search cost is logarithmic | Text |
| npMulti[0] | P vs. NP | Which decision problems are in NP? Select all that apply. | Does this Boolean formula have a satisfying assignment? / Does this graph have a path from S to T? / Does this undirected graph have a cycle through every vertex exactly once? | Text |
| npMulti[1] | P vs. NP | Which yes-or-no problems have an efficiently checkable certificate? Select all that apply. | Is there a subset of these integers that sums to the target? / Can this graph be colored with three colors so adjacent vertices differ? / Does this weighted graph have a tour visiting every vertex once and returning to the start with cost at most K? | Text |
| snippets[0] | Write C code | Sum an array | sum | Dedicated activity |
| snippets[1] | Write C code | Search a linked list | search | Dedicated activity |
| snippets[2] | Write C code | Recursive factorial | factorial | Dedicated activity |
| snippets[3] | Write C code | Search a BST | bst | Dedicated activity |

## Remaining coverage

All 43 concrete topic generators have an attached walkthrough. Of the fixed topic registrations, 48 are attached and 211 use the text fallback. The exam lab has 141 visual entries, 208 text entries, and four dedicated C drafting exercises. Counts are per surface and include overlapping prompts.

The remaining fixed entries need question-specific models or authored conceptual diagrams. The Study Suite's separately scored activities still use their built-in feedback. Existing traces can fall back to explanations after a saved quiz is restored because the app keeps trace data in memory.
