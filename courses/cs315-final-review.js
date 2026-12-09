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

  const applied = [
    {id:'bigo',label:'Big O',questions:[
      ['How many times does count increase when n = 10?','4',['3','5','10'],'The body runs at i = 1, 3, 5, and 7. At i = 9 the strict comparison with n − 1 fails.',
        'int count = 0;\nfor (int i = 1; i < n - 1; i += 2) {\n    count++;\n}'],
      ['Each pass scans the current array and discards half of it. Starting with 16 items, passes scan 16, 8, 4, 2, and 1 items. What is the tight total time for n items?','Θ(n)',['Θ(log n)','Θ(n log n)','Θ(n²)'],'Add the work of the passes. The geometric sum is less than 2n and the first scan alone costs n.'],
      ['The code calls work once per inner iteration. How many times does it call work when n = 6?','15',['21','30','36'],'For outer indices 0 through 5, the inner loop runs 5, 4, 3, 2, 1, and 0 times.',
        'for (int i = 0; i < n; i++) {\n    for (int j = i + 1; j < n; j++) {\n        work();\n    }\n}']
    ]},
    {id:'sort',label:'Sorting',questions:[
      ['Run one left-to-right bubble-sort pass on [4, 1, 3, 2]. What does the array look like at the end of that pass?','[1, 3, 2, 4]',['[1, 2, 3, 4]','[1, 4, 3, 2]','[3, 1, 2, 4]'],'Swap 4 with 1, then with 3, then with 2. One pass puts the largest value last.'],
      ['Merge [2, 7, 9] and [1, 5, 8] in ascending order. Immediately after emitting 1, 2, 5, how many elements remain in each input?','Two on the left, one on the right',['One on the left, two on the right','One on each side','Two on each side'],'Only 2 came from the left list. Values 1 and 5 came from the right list.'],
      ['A stable sort orders (7,A), (4,B), (7,C), (4,D) by number, ascending. What is the resulting order of the letters?','B, D, A, C',['D, B, A, C','B, D, C, A','A, C, B, D'],'The 4s come first and retain B before D. The 7s retain A before C.']
    ]},
    {id:'ll',label:'Linked lists',questions:[
      ['A points to B and B points to C. Variable p points to A. After this code, what list is reachable from p?','A → C',['A → B → C','B → C','A → B'],'The right side reads B’s next link, which is C. Assigning that to A’s next link bypasses B.',
        'p->next = p->next->next;'],
      ['A singly linked list tracks both head and tail. After removing its only node, what must they point to?','Both to NULL',['Only head to NULL','Only tail to NULL','Both to the removed node'],'The empty list has no first or last node. Leaving either pointer on the removed node makes it stale.'],
      ['To reverse A → B → C in place, you are at B and have already reversed A. What must you save before setting B.next to A?','B’s original next pointer to C',['A’s next pointer','The value stored at B','The original head pointer again'],'After overwriting B.next, that link can no longer take you to C. Save C before redirecting the link.'],
      ['A doubly linked list contains A ↔ B ↔ C. Which links must change to unlink B?','A.next becomes C and C.prev becomes A',['A.prev becomes C and C.next becomes A','Only A.next becomes C','Only C.prev becomes A'],'Connect A and C in both directions so that neither remaining node points to B.'],
      ['A singly linked list has a tail pointer. Which operation can still require scanning the whole list?','Remove the tail',['Append after the tail','Read the tail value','Insert at the front'],'Removing the tail requires its predecessor. The tail pointer cannot point back to it.']
    ]},
    {id:'queue',label:'Stacks and queues',questions:[
      ['Enqueue A, B, C into an empty queue, dequeue once, and enqueue D. What do the next two dequeues return?','B, C',['D, C','A, B','C, D'],'The first dequeue removed A. Adding D to the back leaves B, C, D.'],
      ['A capacity-6 circular queue has front = 4 and count = 3. Front indexes the first item. After two removals and one insertion, what are front and count?','front = 0, count = 2',['front = 1, count = 2','front = 0, count = 3','front = 5, count = 2'],'The front wraps from 4 to 5 to 0. Inserting at the back leaves it there. Count changes by −2 + 1.']
    ]},
    {id:'stack',label:'Stacks and queues',questions:[
      ['Evaluate the postfix expression 12 4 2 × −.','4',['−4','16','6'],'Multiplication pops 2 and 4, giving 8. Subtraction then computes 12 − 8.'],
      ['An array stack uses top as the last item index. If top starts at 2, what is top after a pop, two pushes, and another pop?','2',['1','3','4'],'The index changes from 2 to 1 to 2 to 3 and back to 2.']
    ]},
    {id:'recur',label:'Recursion',questions:[
      ['What value does f(6) return?','12',['6','9','20'],'The calls add 6, 4, and 2, then f(0) returns 0.',
        'int f(int n) {\n    if (n <= 0) {\n        return 0;\n    }\n    return n + f(n - 2);\n}'],
      ['A function calls itself twice with n − 1 until n = 0. Starting at n = 3, how many calls occur in total, including the first call and the base cases?','15',['7','8','16'],'There are 1, 2, 4, and 8 calls at successive levels. Adding them gives 15.'],
      ['For a call with n = 3, when is the base case reached and the first output produced?','Base case first, then the first output',['First output before reaching the base case','Output and base case occur in the same call','The base case never runs'],'The recursive call runs before the output statement. The base case returns without producing output.',
        'void trace(int n) {\n    if (n == 0) {\n        return;\n    }\n    trace(n - 1);\n    printf("%d ", n);\n}']
    ]},
    {id:'tree',label:'Trees',questions:[
      ['Root R has left child A and right child B. A has right child C, and B has left child D. What is the postorder traversal?','C, A, D, B, R',['R, A, C, B, D','A, C, R, D, B','C, D, A, B, R'],'Finish each left and right subtree before its parent. Finish both subtrees before R.'],
      ['A binary tree has 7 nodes. What is the smallest possible height measured in edges?','2',['1','3','6'],'Heights 0 and 1 can hold at most 1 and 3 nodes. A perfect height-2 tree holds 7.'],
      ['A full binary tree has 5 internal nodes, each with two children. How many leaves does it have?','6',['4','5','10'],'There are 10 child edges, so 11 nodes in all. Subtract the 5 internal nodes.']
    ]},
    {id:'huffman',label:'Huffman',questions:[
      ['A prefix code uses A = 0, B = 10, C = 110, and D = 111. Decode 110010111.','CABD',['CADB','CBAD','ACBD'],'Read from left to right and stop at each leaf: 110 | 0 | 10 | 111.'],
      ['Symbols A, B, C, D have frequencies 2, 3, 7, 11. Huffman first merges A and B. Which weights are merged on the next step?','5 and 7',['2 and 7','7 and 11','5 and 11'],'The remaining weights are 5, 7, and 11. Merge the two smallest.'],
      ['A occurs 8 times, B 4, and C 2. Their prefix codes have lengths 1, 2, and 2 respectively. How many bits encode all 14 symbols, excluding the codebook?','20',['14','24','28'],'Multiply each frequency by its own code length: 8 × 1 + 4 × 2 + 2 × 2.']
    ]},
    {id:'sets',label:'Sets',questions:[
      ['A = {1, 3, 5, 7} and B = {3, 4, 5, 8}. What is A Δ B?','{1, 4, 7, 8}',['{3, 5}','{1, 7}','{1, 3, 4, 5, 7, 8}'],'Keep items in exactly one set. Remove the shared 3 and 5.'],
      ['A has 12 items, B has 9, and the union has 16. How many items are in both?','5',['3','7','21'],'In 12 + 9, the overlap is counted twice. Subtract the union size to find the overlap.'],
      ['U = {1, 2, 3, 4, 5, 6}, A = {1, 2, 5}, and B = {2, 4, 6}. What is U minus (A ∪ B)?','{3}',['{1, 3, 5}','{2}','{3, 4, 6}'],'The union is {1, 2, 4, 5, 6}. Only 3 is outside it.'],
      ['A = {1, 2, 4}, B = {2, 3, 4}, and C = {4, 5}. What is (A ∩ B) ∪ C?','{2, 4, 5}',['{4}','{1, 2, 3, 4, 5}','{2, 5}'],'A and B share 2 and 4. Taking the union with C adds 5 and keeps just one copy of 4.'],
      ['A = {2, 4, 6} and B = {4, 6, 8, 10}. Which operation gives {8, 10}?','B minus A',['A minus B','A intersect B','A symmetric difference B'],'Start in B and remove 4 and 6, the items it shares with A.'],
      ['Every member of A belongs to B. A has 4 members and B has 7. How big is their symmetric difference?','3',['4','7','11'],'The four members of A are shared. Only the three members of B outside A belong to exactly one set.']
    ]},
    {id:'graph',label:'Graphs',questions:[
      ['An undirected graph has 9 vertices in 3 connected components. How many edges does a spanning forest with one tree per component have?','6',['3','8','9'],'Each component with v vertices contributes v − 1 tree edges. In total that is 9 − 3.'],
      ['An undirected graph has edges A–B, B–C, C–A, and C–D. Which single edge disconnects the graph if removed?','C–D',['A–B','B–C','C–A'],'C–D is the only connection to D. The triangle provides an alternate path around any one of its edges.'],
      ['A simple undirected graph has degrees 3, 3, 2, 2, 2. How many edges does it have?','6',['5','10','12'],'The degree sum is 12. Each edge contributes one to the degree at each end.'],
      ['A connected undirected graph has 6 vertices and 6 edges. What follows?','It contains a cycle',['It is a tree','It has two connected components','It must be complete'],'A tree on six vertices has five edges. Adding an edge to a spanning tree creates a cycle.']
    ]},
    {id:'avl',label:'AVL trees',questions:[
      ['Insert 30, 10, 20 into an empty AVL tree. Which key becomes the root after rebalancing?','20',['10','30','No rotation is needed'],'This is a left-right imbalance. Rotate left at 10, then right at 30.'],
      ['Define balance factor as left height minus right height. A node has left height 1 and right height 3. Its right child is right-heavy. Which rotation repairs this right-right imbalance?','A single left rotation at the node',['A single right rotation at the node','Right at the node’s left child, then left at the node','Left at the node’s right child, then right at the node'],'The node has balance factor −2 and its long branch continues to the right. Rotate left at the node.'],
      ['A node has left height 2 and right height 3. Deleting a leaf reduces the left height to 1 while the right height stays 3. What is the new balance factor, left minus right?','−2',['−1','1','2'],'The new balance factor is 1 − 3 = −2, so that node needs rebalancing.']
    ]},
    {id:'skip',label:'Skip lists',questions:[
      ['The top level has keys 10 → 30 → 60. You are searching for 48 and have reached 30. What is the next move?','Drop down from 30',['Advance to 60','Drop down from 60','Restart the search from 10'],'The next key would overshoot 48, so continue one level lower at the current key.'],
      ['Promotion succeeds on two consecutive coin flips and then fails. Counting the base level, how many levels contain the new node?','3',['1','2','4'],'The base level is always present. Each successful flip adds one more level.'],
      ['Every node in a skip list lands only on the base level. What is the worst-case time to search for a key larger than all n stored keys?','Θ(n)',['Θ(log n)','Θ(1)','Θ(n log n)'],'With no higher links to skip ahead, the search advances through the entire base list.'],
      ['Two levels of a skip list contain key 18. After deleting 18 from the base level, what must happen at the upper level?','Unlink 18 there too',['Leave 18 as a valid upper-level key','Delete its predecessor instead','Remove the entire upper level'],'Deletion removes links to that entry on every level where it appears.'],
      ['At the base level, a search has reached 20 and the next key is 27. What is the result of searching for 24?','24 is absent',['Advance to 27 and report a match','Drop one more level','Restart at the head to check earlier keys'],'The base level is sorted and contains every key. There is no entry between 20 and 27.']
    ]},
    {id:'btree',label:'B-trees',questions:[
      ['A B-tree internal node has keys [12, 30, 48]. Number its children 0 through 3 from left to right. Which child can contain 44?','Child 2',['Child 0','Child 1','Child 3'],'The key lies between 30 and 48, the interval handled by child 2.'],
      ['A B-tree permits at most 2 keys per node. Insert 15 into a leaf containing [10, 20]. When that leaf splits, which key moves up?','15',['10','20','Both 10 and 20'],'The sorted overflow is [10, 15, 20]. The median 15 moves up, leaving 10 and 20 in separate children.'],
      ['In a B-tree of order 5, where order means maximum children, what is the maximum number of keys in a node?','4',['3','5','6'],'An internal node with k keys has k + 1 children. Five children require four separators.']
    ]},
    {id:'hash',label:'Hash tables',questions:[
      ['Use a table of size 11 and h(k) = k mod 11. Slots 2 and 3 are occupied. When inserting 13 with quadratic probes (h + i²) mod 11, starting at i = 0, what is the next index after those two collisions?','6',['4','5','7'],'The home slot is 2. The first two offsets are 0 and 1. The next offset is 4, so probe index 6.'],
      ['A chained hash table has 24 keys in 8 buckets. What is its load factor?','3',['1/3','8','16'],'Load factor is the number of keys divided by the number of buckets. With chaining, it can exceed 1.'],
      ['With double hashing, the home index is 6 in a table of size 7 and the probe step is 3. If 6 and the next probe are occupied, which index is probed third?','5',['3','1','0'],'The probes are 6, (6 + 3) mod 7 = 2, and (6 + 6) mod 7 = 5.'],
      ['A table of size 10 uses a double-hash step of 4. Starting at index 1, how many distinct slots are visited before a repeat?','5',['4','9','10'],'The sequence is 1, 5, 9, 3, 7, then 1 again. A step that shares a factor with the table size can leave slots unreachable.'],
      ['A separate-chaining table of size 5 uses h(k) = k mod 5. Insert 7, 12, and 8. How many keys are in bucket 2?','2',['0','1','3'],'Both 7 and 12 have remainder 2. The key 8 has remainder 3.']
    ]},
    {id:'heap',label:'Heaps',questions:[
      ['Insert 2 into the min-heap array [3, 6, 5, 9, 8]. What is the array after sifting up?','[2, 6, 3, 9, 8, 5]',['[2, 3, 5, 9, 8, 6]','[3, 6, 2, 9, 8, 5]','[2, 6, 5, 9, 8, 3]'],'Append 2 at index 5. It swaps with index 2, then with the root.'],
      ['Remove the maximum from [12, 9, 10, 4, 6, 8], a max heap. After moving the last item to the root and sifting down, what is the heap?','[10, 9, 8, 4, 6]',['[9, 8, 10, 4, 6]','[10, 9, 6, 4, 8]','[8, 9, 10, 4, 6]'],'Move 8 to the root and swap it with the larger child, 10. At index 2, it has no remaining children.'],
      ['Which array is a valid min heap with zero-based indexing?','[1, 4, 2, 8, 5, 3]',['[1, 6, 2, 4, 7, 3]','[2, 4, 1, 8, 5, 3]','[1, 2, 6, 8, 5, 3]'],'Check each parent against its own children. Sibling order is unrestricted.'],
      ['A zero-based min heap is [2, 6, 4, 9, 8, 7]. Decrease the key at index 4 from 8 to 1, then restore the heap. What is the new array?','[1, 2, 4, 9, 6, 7]',['[1, 6, 4, 9, 2, 7]','[2, 1, 4, 9, 6, 7]','[1, 2, 4, 6, 9, 7]'],'Index 4 swaps with its parent at index 1, then with the root at index 0.'],
      ['In a zero-based heap array of length 9, what is the last index that has a child?','3',['4','7','8'],'Index 3 has children at 7 and 8. Index 4 would have its left child at 9, outside the array.']
    ]},
    {id:'graph',key:'traversal',label:'Graph traversal',questions:[
      ['BFS starts at A on the undirected edges A–B, A–C, B–D, C–E, D–F. Neighbors are considered alphabetically. What is the visit order?','A, B, C, D, E, F',['A, B, D, F, C, E','A, C, B, E, D, F','A, B, C, D, F, E'],'BFS dequeues the whole distance-1 layer before the distance-2 layer. F is in the distance-3 layer.'],
      ['Recursive DFS starts at A on the undirected edges A–B, A–C, B–D, C–E, and D–E. Neighbors are considered alphabetically. What is the discovery order?','A, B, D, E, C',['A, B, C, D, E','A, C, E, D, B','A, B, D, C, E'],'Follow the recursive path A → B → D → E → C. Only backtrack when no undiscovered neighbor remains.'],
      ['BFS has already enqueued D from B. While visiting C, it finds another edge to D. What should it do if vertices are marked on enqueue?','Leave D where it is in the queue',['Enqueue D a second time','Move D to the front','Replace D’s first predecessor with C'],'D was already marked discovered. Keeping its first predecessor records a shortest path in the unweighted graph.'],
      ['You need all connected components of an undirected graph. BFS from A finishes with some vertices still unvisited. What should you do next?','Start another BFS at any unvisited vertex',['Restart BFS at A','Switch the exhausted frontier to a priority queue','Count each unvisited vertex as its own component'],'One traversal reaches one component. A new traversal from an unvisited vertex identifies the whole next component.']
    ]},
    {id:'graph',key:'mst',label:'Minimum spanning trees',questions:[
      ['Undirected edges are A–B (2), A–C (5), B–C (3), B–D (6), C–D (4). What is the minimum spanning tree weight?','9',['8','10','11'],'Kruskal adds weights 2, 3, and 4. They connect all four vertices without a cycle.'],
      ['Prim’s tree currently contains A and B. Available edges are A–B (1), A–C (7), B–D (4), and C–D (2). Which edge is added next?','B–D',['C–D','A–B','A–C'],'B–D is the lightest edge with exactly one endpoint in the current tree. C–D has neither endpoint in it yet.'],
      ['In a cycle with edge weights 1, 4, 6, and 6, which deletion leaves a minimum spanning tree?','Delete either edge of weight 6',['Delete the edge of weight 1','Delete the edge of weight 4','Delete both edges of weight 6'],'Removing one edge breaks the cycle while retaining connectivity. Remove a maximum-weight edge to minimize the sum retained.']
    ]},
    {id:'graph',key:'dijkstra',label:'Shortest paths',questions:[
      ['Edges are A–B (6), A–C (2), C–B (1), C–D (7), B–D (2), undirected. What shortest path goes from A to D?','A → C → B → D',['A → B → D','A → C → D','A → B → C → D'],'Via C and B the cost is 2 + 1 + 2 = 5, lower than the direct alternatives through one intermediate vertex.'],
      ['A relaxation considers U → V with weight 4. The current distances are d(U) = 7 and d(V) = 9. What changes?','Neither V’s distance nor its predecessor',['Set V’s distance to 11 and predecessor to U','Set V’s distance to 4 and predecessor to U','Set V’s distance to 7 and predecessor to U'],'The candidate distance is 7 + 4 = 11. Keep the existing shorter distance of 9.'],
      ['Directed edges are S → A (2), S → B (5), and B → A (−6). Why can standard Dijkstra get A wrong?','A may be finalized before the later path through B lowers its distance',['The direct edge to A is absent','A cannot be reached from S','The algorithm must choose B first because its direct distance is larger'],'Dijkstra would finalize A at distance 2. The later route S → B → A has cost −1, so the nonnegative-weight assumption matters.']
    ]},
    {id:'astar',label:'A*',questions:[
      ['A* has three open nodes: A has g = 3, h = 6; B has g = 5, h = 2; C has g = 2, h = 6. Which is expanded next?','B',['A','C','Any of the three'],'The priorities g + h are A: 9, B: 7, and C: 8. A* chooses the smallest.'],
      ['The true cheapest costs to the goal from A, B, C are 6, 2, 4. Which set of estimates is admissible for all three nodes?','h(A) = 6, h(B) = 1, h(C) = 4',['h(A) = 7, h(B) = 1, h(C) = 4','h(A) = 6, h(B) = 3, h(C) = 1','h(A) = 1, h(B) = 2, h(C) = 5'],'An admissible estimate never exceeds the actual remaining cost at any node.'],
      ['A directed edge A → B costs 2 and h(B) = 4. What is the largest value of h(A) allowed by consistency on this edge?','6',['2','4','8'],'Consistency requires h(A) ≤ cost(A, B) + h(B), which is 2 + 4.']
    ]},
    {id:'bplus',label:'B+ trees',questions:[
      ['A B+ leaf splits into left keys [2, 4] and right keys [6, 8]. The parent uses the smallest key of each right child as its separator. What happens to 6?','A copy goes to the parent and 6 remains in the right leaf',['6 moves to the parent and leaves the leaf','6 moves to the left leaf','6 is discarded after the split'],'Internal separators guide lookup. The actual entries remain in the leaves.'],
      ['Leaves are [3, 7] → [10, 14] → [18, 22]. Which keys are at least 7 and less than 18?','7, 10, 14',['10, 14','7, 10, 14, 18','3, 7, 10, 14'],'Start at the inclusive lower limit and follow the leaves until reaching 18, which is excluded.'],
      ['A range query has located its first matching leaf. What does it use to scan subsequent leaves in order?','The leaf-to-leaf next pointers',['The parent’s separator keys as the data records','A new search from the root for every key','A reverse traversal of unrelated internal nodes'],'The leaf links connect consecutive sorted blocks, so the scan can continue directly.']
    ]},
    {id:'avl',key:'bst',label:'BST',questions:[
      ['Insert 9, 4, 13, 6, 5 into an empty unbalanced BST. What search path reaches 5?','9 → 4 → 6 → 5',['9 → 4 → 5','9 → 13 → 6 → 5','9 → 6 → 4 → 5'],'Go left at 9, right at 4, then left at 6.'],
      ['Delete a BST node with key 20 using its inorder successor. Its right subtree contains root 32 with left child 27 and right child 40. What replaces 20?','27',['32','40','20 remains in the tree'],'The inorder successor is the smallest key in the right subtree. Go right once and then as far left as possible.'],
      ['What is the height in edges after inserting 2, 5, 8, 11 into an empty ordinary BST, without rebalancing?','3',['2','4','1'],'Every key takes the right branch at every existing node. Four nodes on a chain give three edges.']
    ]},
    {id:'pvsnp',label:'P vs. NP',questions:[
      ['A solver for one NP-complete decision problem is proved to run in polynomial time. What follows?','P = NP',['P ≠ NP','Only that particular problem is in P','Every problem, even undecidable problems, is in P'],'Every problem in NP reduces to that NP-complete problem in polynomial time. Compose the reduction with the solver.'],
      ['A poly-time reduction converts problem X into problem Y, and Y already has a poly-time solver. What can you conclude?','X is in P',['X is NP-complete','Y is NP-hard','X is outside NP'],'Run the reduction, then solve the resulting instance of Y. Both stages take polynomial time.'],
      ['For the decision version of Vertex Cover, what does a certificate claiming “yes” for input (G, k) need to provide?','At most k vertices incident to every edge',['A list containing every edge but no vertices','Exactly k edges covering every vertex','A proof that the graph has no isolated vertices'],'Check that the list contains at most k vertices and that each edge has at least one selected endpoint.']
    ]}
  ];

  function bankRows(unit,kind) {
    return unit.questions.map(([q,correct,wrong,why,code],index)=>({
      id:(unit.key||unit.id)+'-'+kind+'-'+(index+1),q,c:[correct,...wrong],why,code
    }));
  }
  function question(row) {
    const viz=row.code?codeViz(row.code.split('\n')):'';
    const value=Q(row.q,viz,row.c[0],row.c.slice(1),row.why);
    value.sourceId=row.id;
    return window.CS315Walk?.attachFixed(value,row.code)??value;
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
      const labRow=[unit.label,row.q,row.c[0],row.c[1],row.why,row.c.slice(2),unit.id];
      if(row.code)labRow.push(row.code);
      labRows.push(labRow);
    }
  }
  // Append so existing Final Cram, exam sessions, and saved answers keep their question numbers.
  for(const unit of [...units,...supplements])installUnit(unit,'final');
  for(const unit of practice)installUnit(unit,'final-practice');
  for(const unit of applied)installUnit(unit,'applied-practice');
  applyExtras();
  window.cs315FinalReview={labRows};
}
installCs315FinalReview();
