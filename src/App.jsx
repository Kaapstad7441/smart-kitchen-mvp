import React, { useEffect, useState, useMemo } from 'react';
import TinderCard from 'react-tinder-card';

const FOOD_OPTIONS = ['Pizza','Pasta','Chicken','Fish','Salad','Rice','Eggs','Tofu','Beef','Soup'];
const DIET_OPTIONS = ['None','Vegan','Vegetarian','Gluten-free','Keto','Halal'];
const HOUSE_OPTIONS = ['Just me','Couple','Family of 3+','Family of 5+'];

const SAMPLE_INGREDIENTS = [
  { id: 1, name: 'Chicken Breast', qty: 2, unit: 'pcs' },
  { id: 2, name: 'Eggs', qty: 6, unit: 'pcs' },
  { id: 3, name: 'Tomatoes', qty: 4, unit: 'pcs' }
];

const SAMPLE_MEALS = [
  { id: 'm1', name: 'Chicken & Rice', ingredients: ['Chicken Breast','Rice','Tomatoes']},
  { id: 'm2', name: 'Veggie Omelette', ingredients: ['Eggs','Tomatoes','Spinach']},
  { id: 'm3', name: 'Tomato Salad', ingredients: ['Tomatoes','Lettuce']}
];

export default function App(){
  const [view, setView] = useState('onboarding'); // mandatory onboarding each load
  const [inventory, setInventory] = useState(()=>{
    const s = localStorage.getItem('smartkitchen_inventory');
    return s ? JSON.parse(s) : SAMPLE_INGREDIENTS;
  });
  const [meals, setMeals] = useState(()=>{
    const s = localStorage.getItem('smartkitchen_meals');
    return s ? JSON.parse(s) : SAMPLE_MEALS;
  });
  const [mealPlan, setMealPlan] = useState(()=>{
    const s = localStorage.getItem('smartkitchen_mealplan');
    return s ? JSON.parse(s) : [];
  });
  const [cart, setCart] = useState(()=>{
    const s = localStorage.getItem('smartkitchen_cart');
    return s ? JSON.parse(s) : [];
  });
  const [sharedList, setSharedList] = useState(()=>{
    const s = localStorage.getItem('smartkitchen_shared');
    return s ? JSON.parse(s) : [{id:'s1', text:'Milk - 2L'}];
  });

  useEffect(()=> localStorage.setItem('smartkitchen_inventory', JSON.stringify(inventory)), [inventory]);
  useEffect(()=> localStorage.setItem('smartkitchen_meals', JSON.stringify(meals)), [meals]);
  useEffect(()=> localStorage.setItem('smartkitchen_mealplan', JSON.stringify(mealPlan)), [mealPlan]);
  useEffect(()=> localStorage.setItem('smartkitchen_cart', JSON.stringify(cart)), [cart]);
  useEffect(()=> localStorage.setItem('smartkitchen_shared', JSON.stringify(sharedList)), [sharedList]);

  // Onboarding state - mandatory each load
  const [step, setStep] = useState(0); // 0=food,1=diet,2=house,3=summary
  const [likes, setLikes] = useState([]);
  const [dislikes, setDislikes] = useState([]);
  const [diet, setDiet] = useState(null);
  const [house, setHouse] = useState(null);

  const foodCards = useMemo(()=> FOOD_OPTIONS.map((t,i)=>({id:i, text:t})),[]);
  const dietCards = useMemo(()=> DIET_OPTIONS.map((t,i)=>({id:i, text:t})),[]);
  const houseCards = useMemo(()=> HOUSE_OPTIONS.map((t,i)=>({id:i, text:t})),[]);

  function onSwipe(dir, card, type){
    // dir: 'left' or 'right'
    if(type==='food'){
      if(dir==='right'){
        setLikes(prev=>[...prev, card.text]);
      } else {
        setDislikes(prev=>[...prev, card.text]);
      }
    } else if(type==='diet'){
      if(dir==='right') setDiet(card.text);
    } else if(type==='house'){
      if(dir==='right') setHouse(card.text);
    }
  }

  function nextStep(){
    if(step < 3) setStep(s=>s+1);
    else setView('dashboard');
  }

  function resetOnboarding(){
    setStep(0); setLikes([]); setDislikes([]); setDiet(null); setHouse(null); setView('onboarding');
  }

  // Inventory functions
  function addInventory(name, qty=1, unit='pcs'){ const id=Date.now(); setInventory(p=>[{id,name,qty:Number(qty),unit},...p]); }
  function removeInventory(id){ setInventory(p=>p.filter(i=>i.id!==id)); }
  function updateQty(id,delta){ setInventory(p=>p.map(i=> i.id===id? {...i, qty: Math.max(0,i.qty+delta)}:i)); }

  // Meal planner / cart
  function addMealToPlan(meal){ setMealPlan(p=>[{id:Date.now(), mealId:meal.id, name:meal.name, date:new Date().toLocaleDateString()},...p]); }
  function addMealIngredientsToCart(meal){ const items = meal.ingredients.map(n=>({id:Date.now()+Math.random(), name:n, qty:1})); setCart(p=>[...items,...p]); setView('cart'); }
  function addToCartItem(name,qty=1){ setCart(p=>[{id:Date.now(), name, qty}, ...p]); }
  function clearCart(){ setCart([]); alert('Mock checkout complete — demo.'); setView('dashboard'); }

  const lowItems = inventory.filter(i => typeof i.qty==='number' && i.qty <= 2);

  // Simple personalization: filter meals based on dislikes/diet
  const personalizedMeals = meals.filter(m=> {
    // if any ingredient is disliked, exclude
    const ingLower = m.ingredients.map(x=>x.toLowerCase());
    if(dislikes.some(d=> ingLower.includes(d.toLowerCase()))) return false;
    if(diet && diet.toLowerCase() === 'vegetarian'){
      // exclude meals with chicken/beef/fish
      if(ingLower.some(x=> ['chicken breast','beef','fish'].includes(x))) return false;
    }
    return true;
  });

  // UI components
  const Nav = ()=> (<nav><div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}} className="container"><div><div className='header-title'>Smart Kitchen</div><div className='badge'>MVP</div></div><div className='flex gap-2'><button className='small-btn' onClick={()=>setView('dashboard')}>Dashboard</button><button className='small-btn' onClick={()=>setView('inventory')}>Inventory</button><button className='small-btn' onClick={()=>setView('meals')}>Meal Planner</button><button className='small-btn' onClick={()=>setView('cart')}>Cart</button><button className='small-btn' onClick={()=>setView('shared')}>Shared</button></div></div></nav>);

  // Onboarding card area
  function OnboardingArea({cards, type}){
    const [currentIndex, setCurrentIndex] = useState(cards.length - 1);
    const childRefs = React.useMemo(() => Array(cards.length).fill(0).map(i=>React.createRef()), [cards.length]);

    function swiped(dir, card, index){
      onSwipe(dir, card, type);
      setCurrentIndex(index - 1);
      // if all swiped and it's food step, automatically go to next step
      if(index === 0 && type==='food'){
        // small delay then advance
        setTimeout(()=> setStep(1), 400);
      }
      if(index === 0 && type==='diet'){
        setTimeout(()=> setStep(2), 400);
      }
      if(index === 0 && type==='house'){
        setTimeout(()=> setStep(3), 400);
      }
    }

    function outOfFrame(name) { /* noop */ }

    return (
      <div>
        <div className="tinder-area">
          <div style={{position:'relative', width:340, height:260}}>
            {cards.map((card, idx)=> (
              <TinderCard className="tinder-card" key={card.id} onSwipe={(dir)=>swiped(dir,card,idx)} onCardLeftScreen={()=>outOfFrame(card.text)} preventSwipe={['up','down']}>
                <div className="tinder-card">
                  <div>
                    <h3 style={{fontSize:20, marginBottom:8}}>{card.text}</h3>
                    <div className='small'>{type==='food' ? 'Swipe right to like, left to dislike' : 'Swipe right to choose'}</div>
                  </div>
                </div>
              </TinderCard>
            ))}
          </div>
        </div>
        <div className='controls'>
          <button className='dislike' onClick={()=>{ const idx = Math.max(0, currentIndex); if(idx>=0){ /* programmatic swipe not implemented in this tiny demo */ alert('Use swipe gesture on the card for demo') } }}>Dislike</button>
          <button className='like' onClick={()=>{ const idx = Math.max(0, currentIndex); if(idx>=0){ alert('Use swipe gesture on the card for demo') } }}>Like</button>
        </div>
      </div>
    );
  }

  // Screens
  function OnboardingScreen(){
    return (
      <div>
        <Nav />
        <div className="container">
          <div className="card">
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
              <div><div className="header-title">Welcome to Smart Kitchen</div><div className="small">Let us learn your tastes — swipe to tell us what you like</div></div>
              <div><button className='small-btn' onClick={resetOnboarding}>Reset</button></div>
            </div>

            <div className="mt-6">
              {step===0 && <div><OnboardingArea cards={foodCards} type="food" /><div className='text-right mt-3'><button className='small-btn' onClick={()=>setStep(1)}>Skip food step</button></div></div>}
              {step===1 && <div><OnboardingArea cards={dietCards} type="diet" /><div className='text-right mt-3'><button className='small-btn' onClick={()=>setStep(2)}>Skip diet</button></div></div>}
              {step===2 && <div><OnboardingArea cards={houseCards} type="house" /><div className='text-right mt-3'><button className='small-btn' onClick={()=>setStep(3)}>Skip household</button></div></div>}
              {step===3 && <div style={{padding:12}}><h3>Summary</h3><div className='small'>Likes: {likes.join(', ') || '—'}</div><div className='small'>Dislikes: {dislikes.join(', ') || '—'}</div><div className='small'>Diet: {diet || '—'}</div><div className='small'>Household: {house || '—'}</div><div className='mt-4'><button className='like' onClick={()=>{ /* save profile to localStorage for demo (but onboarding mandatory) */ localStorage.setItem('smartkitchen_profile', JSON.stringify({likes,dislikes,diet,house})); setView('dashboard'); }}>Finish & Go to Dashboard</button></div></div>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  function Dashboard(){
    return (
      <div>
        <Nav />
        <div className="container">
          <div className="grid grid-cols-3">
            <div className="card"><div className='small'>Inventory Items</div><div style={{fontSize:22,fontWeight:700}}>{inventory.length}</div></div>
            <div className="card"><div className='small'>Planned Meals</div><div style={{fontSize:22,fontWeight:700}}>{mealPlan.length}</div></div>
            <div className="card"><div className='small'>Items in Cart</div><div style={{fontSize:22,fontWeight:700}}>{cart.length}</div></div>
          </div>

          <div className="mt-6 grid grid-cols-2">
            <div className="card">
              <div style={{display:'flex',justifyContent:'space-between'}}><div><h3 style={{margin:0}}>Low stock</h3><div className='small'>Items you may want to reorder</div></div><div><button className='small-btn' onClick={()=>setView('inventory')}>Manage</button></div></div>
              <div className='mt-3'>
                {lowItems.length ? lowItems.map(i=> <div key={i.id} className='list-item'>{i.name}<div className='small'>{i.qty} {i.unit}</div></div>) : <div className='small'>All good</div>}
              </div>
            </div>

            <div className="card">
              <div style={{display:'flex',justifyContent:'space-between'}}><div><h3 style={{margin:0}}>Quick Actions</h3><div className='small'>Shortcuts</div></div></div>
              <div className='mt-3'><button className='small-btn' onClick={()=>setView('meals')}>Plan a meal</button> <button className='small-btn' onClick={()=>setView('cart')}>View Cart</button> <button className='like' onClick={()=>{ alert('Suggested meals based on last onboarding (demo).'); setView('meals'); }}>Suggest meals</button></div>
            </div>
          </div>

          <div className='mt-6 card'>
            <h3 style={{marginTop:0}}>Suggested meals</h3>
            <div className='mt-3'>
              {personalizedMeals.map(m=> <div key={m.id} className='list-item'><div><strong>{m.name}</strong><div className='small'>{m.ingredients.join(', ')}</div></div><div><button className='small-btn' onClick={()=>addMealToPlan(m)}>Plan</button> <button className='small-btn' onClick={()=>addMealIngredientsToCart(m)}>Add ingredients</button></div></div>)}
              {personalizedMeals.length===0 && <div className='small'>No suggested meals — try adding ingredients to inventory or modify preferences.</div>}
            </div>
          </div>

        </div>
        <div className='footer'>Smart Kitchen — clickable MVP (demo)</div>
      </div>
    );
  }

  function InventoryScreen(){
    const [name,setName]=useState(''); const [qty,setQty]=useState(1); const [unit,setUnit]=useState('pcs');
    return (
      <div>
        <Nav />
        <div className='container'>
          <div className='card'>
            <h3>Inventory</h3>
            <div style={{display:'flex', gap:16}} className='mt-3'>
              <div style={{flex:2}}>
                {inventory.map(i=> <div key={i.id} className='list-item'><div><strong>{i.name}</strong><div className='small'>{i.qty} {i.unit}</div></div><div><button className='small-btn' onClick={()=>updateQty(i.id,-1)}>-</button><button className='small-btn' onClick={()=>updateQty(i.id,1)}>+</button><button className='small-btn' onClick={()=>addToCartItem(i.name)}>Add to cart</button><button className='small-btn' onClick={()=>removeInventory(i.id)}>Remove</button></div></div>)}
              </div>
              <div style={{flex:1}}>
                <div className='small'>Add item</div>
                <input className='input mt-3' value={name} onChange={e=>setName(e.target.value)} placeholder='Ingredient name' />
                <div style={{display:'flex', gap:8, marginTop:8}}><input className='input' type='number' value={qty} onChange={e=>setQty(e.target.value)} /><input className='input' value={unit} onChange={e=>setUnit(e.target.value)} /></div>
                <button className='like mt-3' onClick={()=>{ if(name.trim()){ addInventory(name.trim(), qty, unit); setName(''); setQty(1); } }}>Add</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function MealsScreen(){ const [name,setName]=useState(''); const [ings,setIngs]=useState('');
    return (<div><Nav /><div className='container'><div className='grid grid-cols-2'><div className='card'><h3>Create meal</h3><input className='input mt-3' placeholder='Meal name' value={name} onChange={e=>setName(e.target.value)} /><input className='input mt-3' placeholder='Ingredients comma separated' value={ings} onChange={e=>setIngs(e.target.value)} /><div className='mt-3'><button className='like' onClick={()=>{ if(name.trim() && ings.trim()){ setMeals(p=>[{id:'m'+Date.now(), name:name.trim(), ingredients:ings.split(',').map(s=>s.trim())}, ...p]); setName(''); setIngs(''); } }}>Add Meal</button> <button className='small-btn' onClick={()=>{ alert('Quick suggest based on inventory (demo)'); }}>Suggest</button></div><div className='mt-4'><h4>Your upcoming plan</h4>{mealPlan.length? mealPlan.map(m=> <div key={m.id} className='list-item'><div>{m.name}</div><div><button className='small-btn' onClick={()=>setMealPlan(p=>p.filter(x=>x.id!==m.id))}>Remove</button></div></div>) : <div className='small'>No meals planned</div>}</div></div><div className='card'><h3>Available meals</h3>{meals.map(m=> <div key={m.id} className='list-item'><div><strong>{m.name}</strong><div className='small'>{m.ingredients.join(', ')}</div></div><div><button className='small-btn' onClick={()=>addMealToPlan(m)}>Plan</button> <button className='small-btn' onClick={()=>addMealIngredientsToCart(m)}>Add ingredients</button></div></div>)}</div></div></div></div>); }

  function CartScreen(){ return (<div><Nav /><div className='container'><div className='card'><h3>Grocery Cart</h3>{cart.length? cart.map(c=> <div key={c.id} className='list-item'><div>{c.name} <div className='small'>x{c.qty}</div></div><div><button className='small-btn' onClick={()=>setCart(p=>p.filter(x=>x.id!==c.id))}>Remove</button></div></div>) : <div className='small'>No items in cart</div>}<div className='mt-3 text-right'><button className='small-btn' onClick={()=>setCart([])}>Clear</button> <button className='like' onClick={()=>clearCart()}>Checkout (mock)</button></div></div></div></div>); }

  function SharedScreen(){ const [text,setText]=useState(''); return (<div><Nav /><div className='container'><div className='card'><h3>Shared list</h3><div style={{display:'flex', gap:8}} className='mt-3'><input className='input' value={text} onChange={e=>setText(e.target.value)} placeholder='Add item for family' /><button className='like' onClick={()=>{ if(text.trim()){ setSharedList(p=>[{id:Date.now().toString(), text:text.trim()}, ...p]); setText(''); } }}>Add</button></div><div className='mt-3'>{sharedList.map(s=> <div key={s.id} className='list-item'><div>{s.text}</div><div><button className='small-btn' onClick={()=>setSharedList(p=>p.filter(x=>x.id!==s.id))}>Remove</button></div></div>)}</div></div></div></div>); }

  return (
    <div>
      {view==='onboarding' && <OnboardingScreen />}
      {view==='dashboard' && <Dashboard />}
      {view==='inventory' && <InventoryScreen />}
      {view==='meals' && <MealsScreen />}
      {view==='cart' && <CartScreen />}
      {view==='shared' && <SharedScreen />}
    </div>
  );
}
