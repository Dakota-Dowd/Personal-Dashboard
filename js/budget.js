// budget.js - Budget tracking functionality

// Budget handling
const budgetGoal = document.getElementById('budget-goal');
const budgetSpent = document.getElementById('budget-spent');
const budgetFill = document.getElementById('budget-fill');
const budgetText = document.getElementById('budget-text');

function updateBudgetUI(){
  if(!budgetGoal || !budgetSpent) return; // Elements may not exist in new layout
  const goal = parseFloat(LS.get('budget_goal', 0))||0;
  const spent = parseFloat(LS.get('budget_spent',0))||0;
  const pct = goal>0 ? Math.min(100, (spent/goal)*100) : 0;
  if(budgetFill) budgetFill.style.width = pct + '%';
  if(budgetText) budgetText.textContent = `${pct.toFixed(0)}% used — ${formatCurrency(spent)} / ${formatCurrency(goal)}`;
}

if(budgetGoal && budgetSpent){
  budgetGoal.value = LS.get('budget_goal','');
  budgetSpent.value = LS.get('budget_spent','');
  [budgetGoal, budgetSpent].forEach(el => el.addEventListener('input', e => { 
    LS.set(el.id==='budget-goal' ? 'budget_goal' : 'budget_spent', e.target.value); 
    updateBudgetUI(); 
  }));
  updateBudgetUI();
}

console.log('Budget tracking loaded');
