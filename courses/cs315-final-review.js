/* Original CS 315 final-review lessons, questions, and terms. */
function installCs315FinalReview() {
  const units = [
    {
      id:'huffman',name:'Huffman Encoding',label:'Huffman',icon:'🗜️',
      notes:[
        'Repeatedly merge the two subtrees with the lowest weights.',
        'Choose the edge labels, then read each code from root to leaf.',
        'A prefix code can be decoded as soon as you reach a leaf.'
      ],
      terms:[
        ['Prefix-free code','No complete codeword is the beginning of another codeword.'],
        ['Weighted path length','Sum of each symbol frequency multiplied by its code length.'],
        ['Huffman merge','Join the two least-weight remaining nodes under a parent of their combined weight.'],
        ['Decode a bit stream','Follow the bits to a leaf, emit its symbol, and return to the root.']
      ],
      questions:[
        ['The remaining Huffman weights are 2, 4, 7, and 9. What is the first new weight?','6',['9','11','16'],'Merge the two smallest weights, 2 and 4.'],
        ['After merging weights 2 and 4, the remaining weights are 6, 7, and 9. Which pair is merged next?','6 and 7',['7 and 9','2 and 6','6 and 9'],'The combined node of weight 6 goes back into the min-priority queue.'],
        ['A code table has A = 0, B = 10, C = 110, D = 111. Decode 101100.','BCA',['ABC','BCD','CAB'],'Read 10 as B, 110 as C, and the remaining 0 as A.'],
        ['Using A = 0, B = 10, C = 110, D = 111, how many bits encode ABDA?','7',['6','8','9'],'The code lengths add to 1 + 2 + 3 + 1 = 7.'],
        ['Which code table is prefix-free?','0, 10, 11',['0, 01, 11','1, 10, 11','00, 0, 1'],'None of 0, 10, and 11 begins with another full code in that table.'],
        ['A frequency is 5 and its Huffman code is 3 bits long. What does it contribute to weighted path length?','15',['8','2','125'],'The symbol appears 5 times and uses 3 bits each time.'],
        ['Two Huffman nodes have equal weights. What can change if a tie is broken differently?','The exact bit assignments',['The input frequencies','Whether codes are prefix-free','The optimal total number of bits'],'Different optimal trees or edge assignments are possible. Use the tie rule given in the question.']
      ],
      lessons:[
        {
          title:'Build a Huffman tree from frequencies',drill:[0,1,5,6],
          recipe:['Put every symbol into a min-priority queue.','Merge the two smallest nodes and return their parent to the queue.','When one tree remains, label the left edge 0 and the right edge 1.'],
          example:[
            ['A: 9, B: 7, C: 4, D: 2','Merge D and C first. Put their parent of weight 6 back into the queue.',0],
            ['Queue: 6, 7, 9','Merge the nodes of weights 6 and 7, then merge the new 13 with A’s 9.',1],
            ['A: 0, D: 100, C: 101, B: 11','Use the smaller node on the left at each merge. Read each root-to-leaf path. The total for these frequencies is 41 bits.',5]
          ],
          mistakes:['Picking the two smallest original frequencies each time instead of using the updated queue.','Reading a code from leaf to root.','Assuming a tie has one mandatory outcome unless the question specifies a rule.']
        },
        {
          title:'Encode and decode with a prefix code',drill:[2,3,4,5],
          recipe:['Encode by replacing each symbol with its code.','Decode by following bits until a complete code is found.','After each decoded symbol, start again at the root.'],
          example:[
            ['A: 0, B: 10, C: 110, D: 111','Each bit sequence ends at a leaf. Code lengths can differ.',4],
            ['10 | 110 | 0','The first two bits give B. The next three give C. The last bit gives A.',2],
            ['ABDA becomes 0 | 10 | 111 | 0','Join those codes to get 0101110. The separators are just for tracing.',3]
          ],
          mistakes:['Breaking the stream into equal-length groups.','Continuing down the same branch after reaching a leaf.']
        }
      ]
    },
    {
      id:'astar',name:'A* Shortest Path',label:'A*',icon:'🧭',
      notes:[
        'g is the best known cost from the start. h estimates the cost still ahead.',
        'Expand the frontier entry with the smallest f = g + h.',
        'With a consistent heuristic, stop when the goal is removed from the frontier.'
      ],
      terms:[
        ['g(n)','Best path cost found from the start to n.'],
        ['h(n)','Estimated cost from n to the goal.'],
        ['f(n)','Priority g(n) + h(n) in A*.'],
        ['Admissible heuristic','An estimate that never exceeds the true remaining cost.'],
        ['Consistent heuristic','With h(goal) = 0, h(u) ≤ cost(u,v) + h(v) for each directed edge.']
      ],
      questions:[
        ['A has g = 4 and h = 1. B has g = 2 and h = 4. Which entry does A* expand next?','A',['B','Both at once','Whichever was inserted first'],'A has f = 5 and B has f = 6.'],
        ['An edge from S to A costs 2. If h(A) = 3, what is f(A) immediately after expanding S?','5',['2','3','6'],'g(A) is 2. Add h(A) = 3.'],
        ['A already has g = 6. A new route reaches A from B with g(B) = 2 and edge cost 3. What is the new g(A)?','5',['6','8','11'],'The new route costs 2 + 3 = 5, which is better than 6.'],
        ['If h(n) = 0 for every node with nonnegative edges, what determines A* priority?','Cost from the start, as in uniform-cost search',['Number of edges only','Estimated remaining cost only','Insertion order only'],'With h = 0, f(n) = g(n). This is the same expansion priority as Dijkstra’s algorithm.'],
        ['A heuristic gives h(A) = 8, but the cheapest route from A to the goal costs 5. Is it admissible?','No',['Yes','Only if A is visited first','Only if h(goal) is 0'],'Admissibility rules out overestimates of the optimal remaining cost.'],
        ['An edge u → v costs 2, h(u) = 5, and h(v) = 2. Does this edge satisfy consistency?','No, because 5 > 2 + 2',['Yes, because 5 is positive','Yes, because 2 ≤ 5','Yes, because h(u) is larger than h(v)'],'The required inequality is h(u) ≤ cost(u,v) + h(v).'],
        ['With a consistent heuristic, when does this A* graph search accept the goal?','When the goal is removed from the frontier with the smallest f value',['As soon as the goal is generated','When every vertex has been expanded','Whenever a frontier node is adjacent to the goal'],'A route first found to the goal can still be improved by a cheaper route.']
      ],
      lessons:[
        {
          title:'Trace A* with a frontier table',drill:[0,1,2,6],
          recipe:['Start with g(S) = 0. For every frontier entry, record g, h, f, and its parent.','Remove the entry with smallest f. Relax its outgoing edges and replace any worse routes.','Accept the goal when it is removed. Follow the parents backward to recover the path.'],
          example:[
            ['Edges: S→A 2, S→B 1, A→G 3, B→A 2, B→G 6. Heuristics: S=4, A=3, B=4, G=0.','After S, A has (g,h,f) = (2,3,5) and B has (1,4,5). This trace breaks ties alphabetically.',1],
            ['Expand A. Add G with g = 5 and f = 5.','The open entries are B and G. The same tie rule expands B next. It offers g(A) = 3 and g(G) = 7, which are both worse.',6],
            ['Remove G. Follow parent pointers G ← A ← S.','The returned route is S → A → G with total cost 5.']
          ],
          mistakes:['Expanding by h alone.','Replacing a cheaper known path with a more expensive one.','Stopping when the goal first appears on the frontier.']
        },
        {
          title:'Check a heuristic and compare with Dijkstra',drill:[3,4,5,6],
          recipe:['Check admissibility against the actual cheapest remaining path.','Check consistency across each edge for an implementation that closes nodes without reopening.','Set h = 0 to see the same priority as uniform-cost search.'],
          example:[
            ['True cost A → G: 5. Proposed h(A): 8.','This estimate overstates the remaining cost.',4],
            ['u → v costs 2. h(u) = 5 and h(v) = 2.','The estimate falls by 3 across an edge of cost 2, so it is inconsistent across that edge.',5],
            ['For every node, h = 0.','Now f = g. The priority is determined by cost from the start.',3]
          ],
          mistakes:['Treating an arbitrary heuristic as an optimality guarantee.','Checking admissibility on edge weights rather than total cost to the goal.']
        }
      ]
    },
    {
      id:'bplus',name:'B+ Trees',label:'B+ trees',icon:'🌳',
      notes:[
        'Internal nodes guide search. Records or record pointers are stored in leaves.',
        'Copy the smallest key in a new right leaf up as a separator after a leaf split.',
        'After a range search reaches its first leaf, follow the leaf links.'
      ],
      terms:[
        ['Internal separator','A routing key used to choose a child subtree.'],
        ['Leaf chain','The linked sequence of leaves used to scan nearby keys in order.'],
        ['Leaf split','Divide an overflowing leaf and copy a separator into its parent.'],
        ['Internal split','Divide an overflowing internal node and move its separator up.']
      ],
      questions:[
        ['Where are the data records or record pointers in a B+ tree?','In the leaves',['Only in the root','In every internal node','Only in the leftmost leaf'],'Internal nodes guide the search. A routing key can appear again in a leaf.'],
        ['An overflowing leaf [4, 8, 12, 16] splits into [4, 8] and [12, 16]. Which key is copied to the parent?','12',['8','16','4'],'In this convention, copy the first key of the right leaf. The record for 12 stays in that leaf.'],
        ['The root separator is 12 and each separator equals the smallest key in its right subtree. Which subtree is searched for key 12?','Right',['Left','Search stops at the root','Either subtree'],'Equality goes right under the stated separator convention.'],
        ['After reaching the first matching record in a B+ tree, how does an inclusive range scan continue?','Follow leaf links until a key is greater than the upper bound',['Return to the root for every item','Follow parent links only','Stop at the first leaf boundary'],'Linked leaves support sequential scanning across node boundaries.'],
        ['Which operation copies a key up while keeping that record in the leaf?','A B+ tree leaf split',['A standard B-tree split','A B+ tree internal split','An inorder traversal'],'A B+ tree leaf split uses a copied separator. In a standard B-tree split the median key moves up.'],
        ['What remains true after a B+ root split?','All leaves are still at the same depth',['The old root stays the root','The leaves must be resorted by hand','The tree becomes skewed'],'Creating a new root increases every leaf’s depth by one.'],
        ['Does leaf capacity always equal the maximum number of internal children?','No, use the capacities stated in the question',['Yes, by definition','Yes, except for the root','Yes, for all odd orders'],'Some conventions and implementations use different capacities for leaves and internal nodes.']
      ],
      lessons:[
        {
          title:'Split a B+ leaf and copy its separator',drill:[0,1,4,5,6],
          recipe:['Use a leaf capacity of three records for this example.','Insert into the correct leaf in sorted order, then split if it overflows.','Copy the smallest key of the new right leaf to the parent and link the leaves.'],
          example:[
            ['One leaf: [4, 8, 16]. Insert 12.','The temporary order is [4, 8, 12, 16], so this leaf overflows.'],
            ['Leaves: [4, 8] → [12, 16]. New root separator: 12.','Copy 12 to the root while keeping its record in the right leaf.',1],
            ['B-tree split: move the median. B+ leaf split: copy the separator.','A B+ internal split moves a routing key upward. Every leaf stays at the same depth.',4]
          ],
          mistakes:['Deleting 12 from the new leaf after copying it to the parent.','Using the same split rule for a leaf as for an internal node.','Assuming the instructor’s tree order also tells you the leaf capacity.']
        },
        {
          title:'Search for one key or scan a range',drill:[0,2,3,6],
          recipe:['Choose a child using the internal separators until you reach a leaf.','For a range, find the first key at or above the lower bound.','Continue on linked leaves and stop at the first value above the upper bound.'],
          example:[
            ['Root separators: [12, 20]. Leaves: [4, 8] → [12, 16] → [20, 23].','This example routes equality to the right side of a separator.',2],
            ['Range: [8, 20] inclusive.','Begin at 8, follow the links to 12 and 16, then include 20. Stop before 23.',3]
          ],
          mistakes:['Returning the root’s copy of a separator as a data record.','Skipping records after the first leaf.','Excluding an endpoint in an inclusive range.']
        }
      ]
    },
    {
      id:'pvsnp',name:'P vs. NP',label:'P vs. NP',icon:'🧩',
      notes:[
        'P and NP describe decision problems. Polynomial time is measured in the input size.',
        'P means polynomial-time solvable. NP means a yes certificate can be checked in polynomial time.',
        'NP-complete means both in NP and NP-hard. Whether P = NP remains open.'
      ],
      terms:[
        ['Decision problem','A problem whose answer is yes or no.'],
        ['P','Decision problems solvable in polynomial time by a deterministic algorithm.'],
        ['NP','Decision problems with polynomial-size yes certificates verifiable in polynomial time.'],
        ['NP-hard','Every problem in NP polynomial-time reduces to the problem.'],
        ['NP-complete','Both in NP and NP-hard.'],
        ['Polynomial reduction','Transform instances in polynomial time while preserving yes and no answers.']
      ],
      questions:[
        ['Which statement must hold whether or not P = NP?','P is a subset of NP',['P and NP are disjoint','Every problem in NP is NP-hard','NP is a subset of P'],'A polynomial-time solver can also verify the yes answer without using a certificate.'],
        ['What does showing that a yes certificate can be checked in polynomial time establish?','Membership in NP',['NP-hardness','That P ≠ NP','That finding a certificate is polynomial time'],'Verification can be fast even when a method for finding the certificate is unknown. The certificate must also be polynomial in size.'],
        ['To prove a decision problem X is NP-hard using a known NP-complete problem K, which direction do you need?','K reduces to X',['X reduces to K','X reduces only to itself','Either direction proves the same claim'],'A solver for X would solve K after the transformation. That makes X at least as hard as K.'],
        ['What two parts are required for NP-completeness?','In NP and NP-hard',['In P and outside NP','NP-hard and outside NP','In NP and exponential in the worst case'],'Prove a polynomial-time verifier and prove hardness through a reduction.'],
        ['If one NP-complete decision problem gets a polynomial-time algorithm, what follows?','P = NP',['P ≠ NP','Only that one problem is in NP','Every NP-hard problem is automatically in NP'],'Every problem in NP can reduce to the NP-complete problem and use the polynomial-time solver.'],
        ['Which question is a decision version of a shortest-path problem?','Is there a path costing at most K?',['What is the minimum path cost?','List every path','Find the highest edge weight in the graph'],'A decision version asks for a yes or no outcome.'],
        ['What is a polynomially checkable certificate for the existence of a Hamiltonian cycle?','A proposed vertex order that visits each vertex once and returns to the start',['The number of vertices alone','The weight of the lightest edge','A claim that the graph is connected'],'Check that every vertex occurs once and every consecutive pair, including last to first, has an edge.'],
        ['Is P = NP currently known?','It is an open problem',['Yes, P = NP has been proved','Yes, P ≠ NP has been proved','Yes, NP was proved to mean non-polynomial'],'The known inclusion is P ⊆ NP. Equality is open.']
      ],
      lessons:[
        {
          title:'Distinguish solving from verifying',drill:[0,1,5,6,7],
          recipe:['Write the question as yes or no.','Describe a certificate for a yes instance.','Explain how to check it in polynomial time without finding it yourself.'],
          example:[
            ['Question: Does this graph have a Hamiltonian cycle?','A certificate is a proposed order of all vertices. Check each consecutive edge and the edge back to the start.',6],
            ['Checking a proposed order is different from finding one.','Showing the check runs in polynomial time establishes membership in NP, given a polynomial-size certificate.',1],
            ['P ⊆ NP','Every problem with a polynomial-time solver can be verified in polynomial time. Equality remains open.',0]
          ],
          mistakes:['Reading NP as “not polynomial.”','Treating a fast verifier as proof that a solution can be found quickly.']
        },
        {
          title:'Follow the direction of a reduction',drill:[2,3,4,7],
          recipe:['Start with a known NP-complete problem K.','Turn an instance of K into an instance of your target X in polynomial time.','Prove that a yes instance of K becomes a yes instance of X and a no instance becomes no.'],
          example:[
            ['K instance → transformation → X instance → solver for X.','If a quick solver for X existed, it would solve K quickly too. This is why the arrow points from K to X.',2],
            ['Hardness plus membership','The reduction establishes NP-hardness. A polynomial-time checker for polynomial-size yes certificates establishes membership in NP.',3],
            ['Suppose X is NP-complete and solvable in polynomial time.','Then any problem in NP can be reduced to X and solved in polynomial time.',4]
          ],
          mistakes:['Reversing the reduction arrow.','Proving hardness and skipping membership in NP.']
        }
      ]
    }
  ];

  const supplements = [
    {
      id:'btree',label:'B-trees',
      questions:[
        ['A B-tree node has keys [10, 20]. Which interval’s child is searched for 15?','Between 10 and 20',['Below 10','Above 20','The child used for every missing key'],'The keys in the node divide the children into ordered intervals.'],
        ['A B-tree root can hold at most two keys. It temporarily contains [4, 8, 12]. What becomes the new root key after splitting it?','8',['4','12','All three keys'],'The median moves up. The two resulting children keep 4 and 12.'],
        ['In a standard B-tree search, what happens when the target equals a key in an internal node?','The key is found',['Always continue until a leaf','Search both adjacent children','Delete the key and restart'],'A B-tree can store matching entries in internal nodes. In a B+ tree, internal keys guide the search to a leaf.'],
        ['After a B-tree root splits, what happens to the depth of the leaves?','All leaves become one level deeper',['Only the left leaves become deeper','The height decreases by one','Nothing changes'],'The split creates a new root above both parts of the old tree.']
      ],
      lessons:[{title:'Search B-tree keys and trace a root split',drill:[0,1,2,3],recipe:['Compare the target with all the sorted keys in the current node.','On an exact match, stop. Otherwise follow the child for the key interval.','When splitting an overflowing node, move the median into the parent.'],
        example:[['Node keys: [10, 20]. Search for 15.','Choose the middle child because 10 < 15 < 20.',0],['Root capacity: 2 keys. Insert 12 into [4, 8].','Temporarily form [4, 8, 12]. Move 8 up into a new root. The two children keep 4 and 12.',1],['Search for 8 in the resulting tree.','The center key is in the root, so the search stops there.',2]],
        mistakes:['Following a single left or right branch without checking the key intervals.','Copying a leaf separator as if this were a B+ tree.']}]
    },
    {
      id:'sort',label:'Sorting',
      questions:[
        ['Merge the sorted runs [2, 7] and [1, 5]. What are the first two output values?','1, 2',['2, 1','1, 5','2, 7'],'Compare the first unused value in each run, then advance only the run you took from.'],
        ['What is the worst-case time complexity of standard merge sort?','O(n log n)',['O(n²)','O(log n)','O(n)'],'There are O(log n) levels of splitting with O(n) merging work per level.'],
        ['How can a standard merge preserve stability when two keys tie?','Take the equal key from the left run first',['Always take the right run first','Reverse both runs','Drop one of the equal keys'],'The left run came first in the original sequence, so this rule preserves the original order of ties.']
      ],
      lessons:[{title:'Merge sort trace',drill:[0,1,2],recipe:['Split the input until each run has at most one value.','Merge by comparing the first remaining values.','Append the rest of a run when the other run runs out.'],
        example:[['Input: [7, 2, 5, 1]','Split into two halves. Sort each half to get [2, 7] and [1, 5].'],['Merge [2, 7] and [1, 5]','Take 1, then 2, then 5. Append the remaining 7.',0],['Sorted output: [1, 2, 5, 7]','Each merge level does linear work, and the splits create logarithmically many levels.',1]],
        mistakes:['Comparing values that have already been used.','Forgetting to append the remaining tail.']}]
    },
    {
      id:'recur',label:'Recursion',
      questions:[
        ['A recursive function makes two calls on n/2 and does O(1) work per call. With n a power of two, how many leaves are in its recursion tree?','n',['log₂ n','2n²','1'],'There are log₂ n levels of branching, so the number of leaves is 2 raised to log₂ n.'],
        ['A function splits into two calls on n/2 and spends O(n) work outside those calls. What is the total running time?','O(n log n)',['O(log n)','O(n²)','O(n)'],'The subproblems do O(n) work per level across O(log n) levels.']
      ],
      lessons:[{title:'Trace two recursive calls and count the work',drill:[0,1],recipe:['Write the base case before tracing.','Draw one node per call and label its input size.','Count the total work across one level and the number of levels.'],
        example:[['n = 8 → 4,4 → 2,2,2,2 → eight 1s','Each call splits in half until n = 1. The tree has eight leaves, even though its depth is three.',0],['Linear local work at a level: 8, 4+4, 2+2+2+2','Each level totals 8 units in this trace. The number of levels grows logarithmically.',1]],
        mistakes:['Multiplying the number of recursive calls by the depth without checking how much work each call does.','Confusing call-stack depth with the total number of calls.']}]
    },
    {
      id:'avl',label:'BST',
      questions:[
        ['Insert 6 into a BST with root 8, left child 4, and right child 12. Where does 6 go?','Right child of 4',['Left child of 4','Left child of 12','Right child of 8'],'Go left from 8, then right from 4.'],
        ['A BST node with two children is removed using its inorder successor. Where is the successor found?','The minimum key in its right subtree',['The maximum key in its right subtree','The minimum key in its left subtree','The root key'],'Go right once, then left until no left child remains.'],
        ['What is the worst-case search time in an ordinary BST that has become a chain?','O(n)',['O(log n)','O(1)','O(n log n)'],'Search follows one branch per level. A chain can have n levels.']
      ],
      lessons:[{title:'Trace ordinary BST search, insert, and delete',drill:[0,1,2],recipe:['At each node, compare the target with the key and take one branch.','For insertion, attach the new key at the first empty position on that route.','To delete a key with two children, replace it with its successor and remove that successor’s old node.'],
        example:[['BST: root 8, left child 4, right child 12. Insert 6.','Go left from 8 and then right from 4.',0],['Now delete 8.','The successor is 12 in this tree. Move 12 to the root and remove it from its old position.',1],['Time depends on height.','Ordinary insertions can produce a chain. An AVL tree restores balance through rotations.',2]],
        mistakes:['Using the smallest key in the entire tree as the successor.','Assuming every BST is balanced.']}]
    }
  ];

  const practice = [
    {
      id:'bigo',label:'Big O',
      questions:[
        ['An outer loop runs n times. On iteration i, its inner loop runs i times. What is the tight running-time bound?','Θ(n²)',['Θ(n)','Θ(n log n)','Θ(log n)'],'The loop counts sum to 0 + 1 + … + (n − 1), which equals n(n − 1)/2.'],
        ['A first loop scans n items. A separate second loop repeatedly halves n. What is the tight total running-time bound?','Θ(n)',['Θ(log n)','Θ(n log n)','Θ(n²)'],'Sequential work adds. The linear scan dominates n + log n.'],
        ['An outer loop doubles i from 1 while i ≤ n. Its inner loop runs i times. For n a power of two, what is the tight bound?','Θ(n)',['Θ(log n)','Θ(n log n)','Θ(n²)'],'The total is 1 + 2 + 4 + … + n = 2n − 1. The inner loop does different amounts of work on different passes.']
      ]
    },
    {
      id:'ll',label:'Linked lists',
      questions:[
        ['A singly linked list contains A → B → C. You have a pointer to A. Which assignments insert X after A and keep the rest of the list?','Set X.next = A.next, then A.next = X',['Set A.next = X, then X.next = A.next','Set X.next = A, then A.next = X','Set A.next = X, then X.next = NULL'],'First save the link to B in X.next, then let A point to X.'],
        ['You know the node to remove from a singly linked list, but have only the head and no predecessor pointer. What is the worst-case time for an ordinary unlink?','Θ(n)',['Θ(1)','Θ(log n)','Θ(n²)'],'The preceding node’s next link must change. Finding that node can require scanning most of the list.']
      ]
    },
    {
      id:'queue',label:'Stacks and queues',
      questions:[
        ['A circular queue of capacity 5 uses back as the index of the last item. If back = 4 and there is one free slot, where does the next item go?','Index 0',['Index 1','Index 3','Index 5'],'Advance back with (4 + 1) mod 5, which wraps to 0.']
      ]
    },
    {
      id:'stack',label:'Stacks and queues',
      questions:[
        ['Evaluate the postfix expression 8 3 − 2 ×.','10',['−10','2','−2'],'The first pop for subtraction is the right operand, so compute 8 − 3 = 5 and then multiply by 2.']
      ]
    },
    {
      id:'recur',label:'Recursion',
      questions:[
        ['f(n) returns immediately at n = 0. Otherwise it calls f(n − 1) and then prints n. What does f(3) print?','1, 2, 3',['3, 2, 1','0, 1, 2, 3','3 only'],'Printing happens after each recursive call returns. The base case returns without printing.'],
        ['A recursive function calls itself twice on n/2 until n = 1. How many frames can be active at once, including the first call, when n = 16?','5',['4','16','31'],'One active branch contains calls on 16, 8, 4, 2, and 1. The second child runs after the first returns.']
      ]
    },
    {
      id:'sort',label:'Sorting',
      questions:[
        ['Insertion sort starts with [3, 7, 2, 5]. What is the array just after inserting 2 into the sorted prefix?','[2, 3, 7, 5]',['[2, 3, 5, 7]','[3, 2, 7, 5]','[3, 7, 5, 2]'],'Shift 7 and 3 right, put 2 at index 0, and leave the unprocessed 5 in place.'],
        ['Quicksort always chooses the last element as pivot. What is the running time on already ascending distinct keys?','Θ(n²)',['Θ(n log n)','Θ(n)','Θ(log n)'],'Each pivot is the largest remaining key. Partitioning scans the subarray and leaves one side with all the other keys.']
      ]
    },
    {
      id:'hash',label:'Hash tables',
      questions:[
        ['Use h(k) = k mod 7 and linear probing. Insert 12, 19, then 26 into an empty table. Where does 26 land?','Index 0',['Index 5','Index 6','Index 1'],'All three keys hash to 5. The first two occupy slots 5 and 6, so the third wraps to 0.'],
        ['A search probes a deleted slot before reaching the key’s current position. How should it handle the deleted slot?','Continue probing',['Stop and return missing','Treat the deleted key as a match','Restart from slot zero'],'A tombstone may be inside a probe sequence. A slot that has never been used can terminate the search.']
      ]
    },
    {
      id:'tree',label:'Trees',
      questions:[
        ['Root A has left child B and right child C. B has only a right child D. What is the postorder traversal?','D, B, C, A',['A, B, D, C','B, D, A, C','B, D, C, A'],'Visit the left subtree, then the right subtree, then the root. The left subtree finishes D before B.'],
        ['A binary tree stores its root at array index 0. Which index is the parent of a node at index 8?','3',['4','7','16'],'Take floor((8 − 1)/2). Index 8 is the right child of index 3.']
      ]
    },
    {
      id:'avl',key:'bst',label:'BST',
      questions:[
        ['Delete root 20 by using its inorder successor. Its right subtree is rooted at 32, with left child 25, and 25 has right child 28. What replaces 32’s left link?','28',['20','32','NULL'],'Move successor 25 into the root position. Its original node has a right child, so connect 32 directly to 28.'],
        ['Insert distinct keys 2, 4, 6, 8 into an ordinary BST in that order. How many keys are compared when searching for 8?','4',['1','2','3'],'Each insert becomes the right child of the previous node. The search compares 8 against all four keys.']
      ]
    },
    {
      id:'heap',label:'Heaps',
      questions:[
        ['Insert 2 into the min-heap [3, 7, 5, 11, 9]. What is the resulting array?','[2, 7, 3, 11, 9, 5]',['[2, 3, 7, 11, 9, 5]','[3, 7, 2, 11, 9, 5]','[2, 7, 5, 11, 9, 3]'],'Append 2 at index 5. Swap it with parent 5 at index 2, then with root 3.'],
        ['Remove the minimum from [2, 6, 4, 9, 8, 7]. What is the resulting min-heap array?','[4, 6, 7, 9, 8]',['[6, 7, 4, 9, 8]','[7, 6, 4, 9, 8]','[4, 7, 6, 9, 8]'],'Move 7 to the root. Its smaller child is 4, so swap with 4. The new position at index 2 has no children.']
      ]
    },
    {
      id:'huffman',label:'Huffman',
      questions:[
        ['Given symbol weights 1, 1, 3, and 5, what is the total number of bits for an optimal Huffman encoding of those occurrences?','17',['10','15','20'],'The merged weights are 2, 5, and 10. Their sum gives the weighted path length, since each merge adds one bit to every symbol below it.'],
        ['A prefix code assigns A = 0, B = 10, C = 110, and D = 111. What happens when you try to decode 0110?','It decodes to AC',['It decodes to AB','It ends with an unfinished codeword','It decodes to DA'],'Read 0 as A, return to the root, and then read 110 as C.']
      ]
    },
    {
      id:'graph',key:'traversal',label:'Graph traversal',
      questions:[
        ['Undirected edges are A–B, A–C, B–D, and C–E. BFS starts at A and inspects neighbors alphabetically. What is the visit order?','A, B, C, D, E',['A, B, D, C, E','A, C, B, E, D','A, D, E, B, C'],'A queues B and C. D joins behind C when B is processed, and E joins behind D.'],
        ['Which representation uses Θ(V + E) space for a sparse graph and lets you iterate directly over each vertex’s neighbors?','Adjacency lists',['A V × V adjacency matrix','A V × E incidence matrix','A single sorted array of vertex names'],'Store one list per vertex and one entry per directed edge or two entries per undirected edge.']
      ]
    },
    {
      id:'graph',key:'mst',label:'Minimum spanning trees',
      questions:[
        ['Undirected edges are A–B(1), A–C(3), B–C(2), C–D(4), B–D(6). What is the total weight of the MST?','7',['6','8','10'],'Take A–B and B–C. Skip A–C because it would create a cycle. C–D connects D for a total of 1 + 2 + 4.'],
        ['Prim starts at A with edges A–B(1), A–C(3), B–C(2), C–D(4), B–D(6). Which edge does it take second?','B–C',['A–C','C–D','B–D'],'After A–B, choose the cheapest edge with one endpoint inside {A, B} and one endpoint outside.'],
        ['Kruskal has accepted A–B(1) and B–C(2). The next sorted edge is A–C(3). What happens?','Skip A–C because A and C are already connected',['Accept A–C before exploring D','Replace A–B with A–C','Restart the algorithm from C'],'A–B–C already connects both endpoints, so adding A–C would form a cycle.']
      ],
      lessons:[{
        title:'Trace Prim and Kruskal on the same graph',drill:[0,1,2],
        recipe:['For Prim, start at a vertex and repeatedly take the cheapest edge that exits the current tree.','For Kruskal, scan edges from lightest to heaviest and join only different components.','On a connected graph, stop after selecting V − 1 edges.'],
        example:[
          ['Edges: A–B(1), A–C(3), B–C(2), C–D(4), B–D(6)','Prim starts at A and adds A–B. From {A, B}, it can now add B–C for weight 2.',1],
          ['Sorted edges: A–B, B–C, A–C, C–D, B–D','Kruskal takes the first two edges. A–C would form a cycle, so the next accepted edge is C–D.',2],
          ['MST: A–B, B–C, C–D','Both runs span all four vertices at total weight 7.',0]
        ],
        mistakes:['In Prim, taking an edge between two vertices outside the current tree.','In Kruskal, adding an edge whose endpoints are already connected.']
      }]
    },
    {
      id:'graph',key:'dijkstra',label:'Shortest paths',
      questions:[
        ['Directed edges are S→A(7), S→B(2), B→A(1), A→G(3), B→G(8). What is the shortest path from S to G?','S→B→A→G, cost 6',['S→B→G, cost 10','S→A→G, cost 10','S→B→A→G, cost 3'],'Going through B lowers A’s distance to 3. From A, the edge to G adds 3 more.'],
        ['In Dijkstra, d(B) = 2 and d(A) = 7. Relaxing B→A with weight 1 changes A’s distance and predecessor to what?','Distance 3, predecessor B',['Distance 1, predecessor B','Distance 7, predecessor B','Distance 3, predecessor S'],'Compare the old 7 with the new candidate 2 + 1. Store B as the previous vertex on the improved route.'],
        ['Why can a negative edge make Dijkstra’s algorithm give an incorrect result?','A vertex marked final might still be improved later',['A negative edge can never be traversed','The queue cannot store a negative number','The algorithm then minimizes the number of edges'],'Finalization assumes that a later route through an unfinished vertex cannot reduce the distance of a finished vertex. A negative edge can break that assumption.']
      ],
      lessons:[{
        title:'Update Dijkstra distances and recover the path',drill:[0,1,2],
        recipe:['Initialize the source distance to 0 and all others to infinity.','Finalize the unfinished vertex with the smallest tentative distance. Relax its outgoing edges.','When an edge improves a distance, save the new predecessor. Follow predecessors back from the destination.'],
        example:[
          ['S→A(7), S→B(2), B→A(1), A→G(3), B→G(8)','After S, A has distance 7 and B has distance 2. Finalize B next.'],
          ['From B: candidate A = 2 + 1, candidate G = 2 + 8','Update A to 3 and G to 10, with B as their predecessor. A now has the smallest tentative distance.',1],
          ['From A: candidate G = 3 + 3','Update G to 6 with predecessor A. Finalize G, then follow G ← A ← B ← S.',0]
        ],
        mistakes:['Choosing the smallest single edge instead of the smallest total tentative distance.','Stopping when the destination is first discovered.']
      }]
    },
    {
      id:'astar',label:'A*',
      questions:[
        ['A* has two frontier entries. X has g = 7 and h = 0. Y has g = 3 and h = 2. What is expanded next?','Y, with f = 5',['X, with f = 0','X, with f = 7','Y, with f = 3'],'Use g + h. Y has priority 5, while X has priority 7 even though its heuristic is zero.'],
        ['An edge A→B costs 4. If h(A) = 7, what is the smallest h(B) that satisfies consistency on this edge?','3',['0','4','11'],'Consistency requires 7 ≤ 4 + h(B), so h(B) must be at least 3 on this edge.']
      ]
    },
    {
      id:'avl',label:'AVL trees',
      questions:[
        ['Insert 30, 10, 20 into an empty AVL tree. Which rotations repair the first imbalance?','Left at 10, then right at 30',['Single right at 30','Right at 10, then left at 30','Single left at 30'],'The insertion went left from 30 and then right from 10, so this is a left-right case.'],
        ['Insert 10, 30, 20 into an empty AVL tree. What is the root after rebalancing?','20',['10','30','The root is unchanged until another insert'],'This is a right-left case. Rotate right at 30, then left at 10 to bring 20 to the root.'],
        ['A node has left height 1 and right height 3. With balance defined as left height minus right height, what is its balance factor?','−2',['+2','−1','0'],'Subtract right height from left height: 1 − 3 = −2, so the node is right-heavy and needs repair.']
      ],
      lessons:[{
        title:'Trace AVL double rotations',drill:[0,1,2],
        recipe:['After insertion, work up to the first ancestor whose child heights differ by more than one.','If the heavy child leans in the opposite direction, rotate that child first.','Rotate the unbalanced ancestor in the opposite direction of its heavy side, then update heights.'],
        example:[
          ['Insert 30, 10, 20. The path from 30 goes left, then right.','The heavy left child, 10, leans right. Rotate it left to bring 20 directly below 30.',0],
          ['Rotate right at 30.','The new root is 20. Its left child is 10 and its right child is 30.'],
          ['Mirror case: insert 10, 30, 20.','Rotate right at 30, then left at 10. The new root is 20 again.',1]
        ],
        mistakes:['Doing a single rotation on a zigzag path.','Changing the BST key order when reattaching a subtree.']
      }]
    },
    {
      id:'skip',label:'Skip lists',
      questions:[
        ['You are at key 10 on an upper skip-list level. The next key on that level is 30. You seek key 24. What is your next move?','Drop down from 10',['Move right to 30','Return to the top-level head','Conclude that 24 is missing'],'Moving to 30 would overshoot. A lower level may contain more keys between 10 and 30.'],
        ['With independent fair-coin promotions, what are the expected and worst-case search times in a standard skip list?','Expected O(log n), worst-case O(n)',['Both O(log n)','Expected O(1), worst-case O(log n)','Both O(n²)'],'Random promotions usually provide shortcuts. A sparse set of promotions can leave you scanning the base list.']
      ]
    },
    {
      id:'btree',label:'B-trees',
      questions:[
        ['A B-tree root holds [20]. Its right leaf overflows to [24, 28, 35] and the median is promoted. What are the root’s keys afterward?','[20, 28]',['[20, 24]','[20, 35]','[28]'],'Move 28 into the root and split the original right child into leaves with keys 24 and 35.'],
        ['A B-tree node has three keys. If it is an internal node, how many children does it have?','4',['2','3','6'],'Three ordered keys divide the possible search values into four open intervals, one per child.']
      ]
    },
    {
      id:'bplus',label:'B+ trees',
      questions:[
        ['A B+ root separator is 15, the smallest key in the right leaf. Where do you retrieve the record for key 15?','The right leaf',['The root','The left leaf','Both leaves'],'The root’s 15 routes the search to the right. The data record remains in the leaf.'],
        ['Linked leaves are [3, 6] → [9, 12] → [15, 18]. Which keys are returned by the inclusive range [6, 15]?','6, 9, 12, 15',['9, 12','6, 9, 12','6, 9, 12, 15, 18'],'Start at the first key at least 6. Follow the leaf links and stop at the first key greater than 15.']
      ]
    },
    {
      id:'pvsnp',label:'P vs. NP',
      questions:[
        ['A proposed certificate for Hamiltonian cycle lists the vertices in order. What must the verifier check?','Every vertex appears exactly once and all consecutive pairs, including last to first, are edges',['The first vertex has the largest degree','Its total weight is the lowest possible','Every edge in the graph appears in the list'],'A Hamiltonian cycle visits each vertex once before returning to the start. Checking the proposed order takes polynomial time.'],
        ['To prove problem X is NP-hard using a known NP-complete problem Y, which direction should the polynomial-time reduction go?','From Y to X',['From X to Y','From X to itself','From Y to itself'],'If a fast solver for X would solve Y after a polynomial transformation, then X is at least as hard as Y.']
      ]
    }
  ];

  function bankRows(unit,kind) {
    return unit.questions.map(([q,correct,wrong,why],index)=>({
      id:(unit.key||unit.id)+'-'+kind+'-'+(index+1),q,c:[correct,...wrong],why
    }));
  }
  function question(row) {
    const value=Q(row.q,'',row.c[0],row.c.slice(1),row.why);
    value.sourceId=row.id;
    return value;
  }
  function lessonRows(unit,bank) {
    return (unit.lessons||[]).map(lesson=>({
      t:lesson.title,idea:unit.notes||[lesson.example[0][1]],
      recipe:lesson.recipe,oops:lesson.mistakes,
      gen:()=>question(pick(lesson.drill.map(index=>bank[index]))),
      make:()=>lesson.example.map(([display,explanation,index])=>{
        const drill=bank[index];
        return step('<div class="mono" style="white-space:normal">'+esc(display)+'</div>',
          esc(explanation),drill?askQ(drill.q,drill.c[0],drill.c.slice(1)):null);
      })
    }));
  }
  const labRows=[];
  function installUnit(unit,kind){
    const bank=bankRows(unit,kind);
    const lessons=lessonRows(unit,bank);
    if(TOPICS[unit.id]){
      const base=baseOf(unit.id);
      base.bank.push(...bank);
      base.lessons.push(...lessons);
      base.gens.push(()=>question(pick(bank)));
      BANK[unit.id]=base.bank.slice();
      LESSONS[unit.id]=base.lessons.slice();
      TOPICS[unit.id].gens=base.gens.slice();
    }else{
      BANK[unit.id]=bank;
      LESSONS[unit.id]=lessons;
      GLOSS[unit.id]=unit.terms;
      TOPICS[unit.id]={name:unit.name,short:unit.name,icon:unit.icon,course:'cs315',lec:'Final review',
        notes:unit.notes,gens:[()=>question(pick(bank))]};
    }
    for(const row of bank){
      labRows.push([unit.label,row.q,row.c[0],row.c[1],row.why,row.c.slice(2),unit.id]);
    }
  }
  // Append so existing Final Cram, exam sessions, and saved answers keep their question numbers.
  for(const unit of [...units,...supplements])installUnit(unit,'final');
  for(const unit of practice)installUnit(unit,'final-practice');
  applyExtras();
  window.cs315FinalReview={labRows};
}
installCs315FinalReview();
