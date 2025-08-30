import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './SalesReturn.css';

const SalesReturn = () => {
  const navigate = useNavigate();
  const [returnItems, setReturnItems] = useState([
    {
      id: 1,
      name: 'Para Drop',
      lifa: true,
      unitPack: '1/15 Ml',
      batch: 'batch',
      expiry: '1/1',
      mrp: 0,
      qty: 1,
      discountPercent: 0,
      discountedPrice: 0,
      gstPercent: 0,
      amount: 0
    }
  ]);
  
  const [customerInfo, setCustomerInfo] = useState({
    search: '',
    billingFor: 'self',
    doctor: ''
  });
  
  const [headerControls, setHeaderControls] = useState({
    owner: 'Owner',
    credit: 'Credit'
  });
  
  const [currentNewItem, setCurrentNewItem] = useState({
    name: '',
    lifa: true,
    unitPack: '',
    location: '',
    batch: '',
    expiry: '',
    mrp: '',
    qty: 1,
    discountPercent: 0,
    discountedPrice: '',
    gstPercent: 0,
    amount: 0
  });
  
  const [showAllFields, setShowAllFields] = useState(false);
  const [salesType, setSalesType] = useState('return');
  const itemInputRefs = useRef({});

  const addItem = () => {
    const newItem = {
      id: Date.now(),
      ...currentNewItem
    };
    setReturnItems([...returnItems, newItem]);
    
    // Reset for new item
    setCurrentNewItem({
      name: '',
      lifa: true,
      unitPack: '',
      location: '',
      batch: '',
      expiry: '',
      mrp: '',
      qty: 1,
      discountPercent: 0,
      discountedPrice: '',
      gstPercent: 0,
      amount: 0
    });
    setShowAllFields(false);
  };

  const handleNewItemChange = (field, value) => {
    setCurrentNewItem(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Show all fields when user enters item name
    if (field === 'name' && value.trim() && !showAllFields) {
      setShowAllFields(true);
    }
  };

  const handleKeyDown = (e, currentField) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
      const fieldOrder = ['name', 'unitPack', 'location', 'batch', 'expiry', 'mrp', 'qty', 'discountPercent', 'gstPercent'];
      const currentIndex = fieldOrder.indexOf(currentField);
      
      if (currentIndex < fieldOrder.length - 1) {
        // Move to next field
        const nextField = fieldOrder[currentIndex + 1];
        if (itemInputRefs.current[nextField]) {
          itemInputRefs.current[nextField].focus();
        }
      } else {
        // Last field - add item and reset
        if (currentNewItem.name.trim()) {
          addItem();
        }
      }
    }
  };

  const removeItem = (itemId) => {
    setReturnItems(prev => prev.filter(item => item.id !== itemId));
  };

  const updateItem = (itemId, field, value) => {
    setReturnItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const updatedItem = { ...item, [field]: value };
        
        // Calculate amount when relevant fields change
        if (['mrp', 'qty', 'discountPercent', 'gstPercent'].includes(field)) {
          const mrp = parseFloat(updatedItem.mrp) || 0;
          const qty = parseInt(updatedItem.qty) || 0;
          const discountPercent = parseFloat(updatedItem.discountPercent) || 0;
          const gstPercent = parseFloat(updatedItem.gstPercent) || 0;
          
          const subtotal = mrp * qty;
          const discount = (subtotal * discountPercent) / 100;
          const afterDiscount = subtotal - discount;
          const gst = (afterDiscount * gstPercent) / 100;
          updatedItem.amount = (afterDiscount + gst).toFixed(2);
          updatedItem.discountedPrice = (mrp - (mrp * discountPercent / 100)).toFixed(2);
        }
        
        return updatedItem;
      }
      return item;
    }));
  };

  const calculateTotals = () => {
    const totalQty = returnItems.reduce((sum, item) => sum + (parseInt(item.qty) || 0), 0);
    const totalItems = returnItems.length;
    const totalGst = returnItems.reduce((sum, item) => {
      const mrp = parseFloat(item.mrp) || 0;
      const qty = parseInt(item.qty) || 0;
      const discountPercent = parseFloat(item.discountPercent) || 0;
      const gstPercent = parseFloat(item.gstPercent) || 0;
      
      const subtotal = mrp * qty;
      const discount = (subtotal * discountPercent) / 100;
      const afterDiscount = subtotal - discount;
      const gst = (afterDiscount * gstPercent) / 100;
      
      return sum + gst;
    }, 0);
    
    const netTotal = returnItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    
    return { totalQty, totalItems, totalGst: totalGst.toFixed(0), netTotal: netTotal.toFixed(0) };
  };

  const totals = calculateTotals();

  // Update current new item totals in real-time
  useEffect(() => {
    if (currentNewItem.mrp && currentNewItem.qty) {
      const mrp = parseFloat(currentNewItem.mrp) || 0;
      const qty = parseInt(currentNewItem.qty) || 0;
      const discountPercent = parseFloat(currentNewItem.discountPercent) || 0;
      const gstPercent = parseFloat(currentNewItem.gstPercent) || 0;
      
      const subtotal = mrp * qty;
      const discount = (subtotal * discountPercent) / 100;
      const afterDiscount = subtotal - discount;
      const gst = (afterDiscount * gstPercent) / 100;
      
      setCurrentNewItem(prev => ({
        ...prev,
        amount: (afterDiscount + gst).toFixed(2),
        discountedPrice: (mrp - (mrp * discountPercent / 100)).toFixed(2)
      }));
    }
  }, [currentNewItem.mrp, currentNewItem.qty, currentNewItem.discountPercent, currentNewItem.gstPercent]);

  return (
    <div className="main-content">
      <div className="sales-return-container">
        <div className="page-header">
          <div className="breadcrumb">
            <span className="breadcrumb-icon">💡</span>
            Sales &gt; Sales Return Order &gt; 
            <select 
              className="sales-type-dropdown"
              value={salesType}
              onChange={(e) => {
                setSalesType(e.target.value);
                if (e.target.value === 'sales') {
                  navigate('/sales');
                }
              }}
            >
              <option value="sales">New</option>
              <option value="return">Sales Return</option>
            </select>
          </div>
          <div className="header-controls">
            <select 
              className="control-select" 
              value={headerControls.owner}
              onChange={(e) => setHeaderControls(prev => ({ ...prev, owner: e.target.value }))}
            >
              <option value="Owner">Owner</option>
              <option value="Staff">Staff</option>
            </select>
            <select 
              className="control-select" 
              value={headerControls.credit}
              onChange={(e) => setHeaderControls(prev => ({ ...prev, credit: e.target.value }))}
            >
              <option value="Credit">Credit</option>
              <option value="Cash">Cash</option>
            </select>
            <button className="save-btn">
              Save
            </button>
            <button className="settings-btn">
              Settings
            </button>
          </div>
        </div>

        <div className="sales-return-content">
          <div className="bill-info-section">
            <div className="bill-date">
              <div className="date-icon">📅</div>
              <div className="date-info">
                <span className="label">Bill Date</span>
                <span className="date">29/08/2025</span>
              </div>
            </div>
            <div className="customer-info">
              <div className="customer-icon">👤</div>
              <div className="customer-details">
                <span className="label">Customer Mobile / Name</span>
                <input 
                  type="text" 
                  placeholder="Search by Mobile, Name" 
                  value={customerInfo.search}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, search: e.target.value }))}
                />
                <button className="create-counter-bill">Create as Counter Bill</button>
              </div>
            </div>
            <div className="billing-for">
              <span className="label">Billing for</span>
              <select 
                value={customerInfo.billingFor}
                onChange={(e) => setCustomerInfo(prev => ({ ...prev, billingFor: e.target.value }))}
              >
                <option value="self">Self</option>
                <option value="family">Family</option>
                <option value="company">Company</option>
              </select>
            </div>
            <div className="doctor-info">
              <div className="doctor-icon">🔍</div>
              <div className="doctor-details">
                <span className="label">Doctor</span>
                <input 
                  type="text" 
                  placeholder="Enter Doctor Name" 
                  value={customerInfo.doctor}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, doctor: e.target.value }))}
                />
              </div>
            </div>
          </div>

          <div className="items-table-section">
            <div className="table-header">
              <div className="header-cell">Item Name</div>
              <div className="header-cell">LIFA/LILA</div>
              <div className="header-cell">Unit/Pack</div>
              <div className="header-cell">Batch</div>
              <div className="header-cell">Expiry</div>
              <div className="header-cell">MRP</div>
              <div className="header-cell">Qty.</div>
              <div className="header-cell">Disc%</div>
              <div className="header-cell">D.Price</div>
              <div className="header-cell">GST%</div>
              <div className="header-cell">Amount</div>
              <div className="header-cell">Action</div>
            </div>
            <div className="items-container">
              {returnItems.map((item) => (
                <div key={item.id} className="item-row">
                  <div className="item-cell">
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                      placeholder="Enter item name"
                    />
                  </div>
                  <div className="item-cell">
                    <label className="lifa-lila-switch">
                      <input
                        type="checkbox"
                        checked={item.lifa}
                        onChange={(e) => updateItem(item.id, 'lifa', e.target.checked)}
                      />
                      <span className="slider">
                        <div className="slider-labels">
                          <span>LILA</span>
                          <span>LIFA</span>
                        </div>
                      </span>
                    </label>
                  </div>
                  <div className="item-cell">
                    <input
                      type="text"
                      value={item.unitPack}
                      onChange={(e) => updateItem(item.id, 'unitPack', e.target.value)}
                      placeholder="Unit/Pack"
                    />
                  </div>
                  <div className="item-cell">
                    <input
                      type="text"
                      value={item.batch}
                      onChange={(e) => updateItem(item.id, 'batch', e.target.value)}
                      placeholder="Batch"
                    />
                  </div>
                  <div className="item-cell">
                    <input
                      type="text"
                      value={item.expiry}
                      onChange={(e) => updateItem(item.id, 'expiry', e.target.value)}
                      placeholder="MM/YY"
                    />
                  </div>
                  <div className="item-cell">
                    <input
                      type="number"
                      value={item.mrp}
                      onChange={(e) => updateItem(item.id, 'mrp', e.target.value)}
                      placeholder="MRP"
                    />
                  </div>
                  <div className="item-cell">
                    <input
                      type="number"
                      value={item.qty}
                      onChange={(e) => updateItem(item.id, 'qty', e.target.value)}
                      min="1"
                    />
                  </div>
                  <div className="item-cell">
                    <div className="discount-writer">
                      <input
                        type="number"
                        className="discount-input"
                        value={item.discountPercent}
                        onChange={(e) => updateItem(item.id, 'discountPercent', e.target.value)}
                        min="0"
                        max="100"
                      />
                      <span className="discount-type">%</span>
                    </div>
                  </div>
                  <div className="item-cell">
                    <input
                      type="number"
                      value={item.discountedPrice}
                      readOnly
                      placeholder="D.Price"
                    />
                  </div>
                  <div className="item-cell">
                    <input
                      type="number"
                      value={item.gstPercent}
                      onChange={(e) => updateItem(item.id, 'gstPercent', e.target.value)}
                      placeholder="GST%"
                    />
                  </div>
                  <div className="item-cell">
                    <span>₹{item.amount}</span>
                  </div>
                  <div className="item-cell">
                    <button
                      className="remove-item-btn"
                      onClick={() => removeItem(item.id)}
                      title="Remove Item"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
              
              {/* Dynamic Add Item Row */}
              <div className="item-row add-item-dynamic">
                <div className="item-cell">
                  <input
                    ref={el => itemInputRefs.current['name'] = el}
                    type="text"
                    value={currentNewItem.name}
                    onChange={(e) => handleNewItemChange('name', e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, 'name')}
                    placeholder="Enter item name"
                  />
                </div>
                
                {showAllFields && (
                  <>
                    <div className="item-cell">
                      <label className="lifa-lila-switch">
                        <input
                          type="checkbox"
                          checked={currentNewItem.lifa}
                          onChange={(e) => handleNewItemChange('lifa', e.target.checked)}
                        />
                        <span className="slider">
                          <div className="slider-labels">
                            <span>LILA</span>
                            <span>LIFA</span>
                          </div>
                        </span>
                      </label>
                    </div>
                    <div className="item-cell">
                      <input
                        ref={el => itemInputRefs.current['unitPack'] = el}
                        type="text"
                        value={currentNewItem.unitPack}
                        onChange={(e) => handleNewItemChange('unitPack', e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, 'unitPack')}
                        placeholder="Unit/Pack"
                      />
                    </div>
                    <div className="item-cell">
                      <input
                        ref={el => itemInputRefs.current['batch'] = el}
                        type="text"
                        value={currentNewItem.batch}
                        onChange={(e) => handleNewItemChange('batch', e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, 'batch')}
                        placeholder="Batch"
                      />
                    </div>
                    <div className="item-cell">
                      <input
                        ref={el => itemInputRefs.current['expiry'] = el}
                        type="text"
                        value={currentNewItem.expiry}
                        onChange={(e) => handleNewItemChange('expiry', e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, 'expiry')}
                        placeholder="MM/YY"
                      />
                    </div>
                    <div className="item-cell">
                      <input
                        ref={el => itemInputRefs.current['mrp'] = el}
                        type="number"
                        value={currentNewItem.mrp}
                        onChange={(e) => handleNewItemChange('mrp', e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, 'mrp')}
                        placeholder="MRP"
                      />
                    </div>
                    <div className="item-cell">
                      <input
                        ref={el => itemInputRefs.current['qty'] = el}
                        type="number"
                        value={currentNewItem.qty}
                        onChange={(e) => handleNewItemChange('qty', e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, 'qty')}
                        min="1"
                      />
                    </div>
                    <div className="item-cell">
                      <div className="discount-writer">
                        <input
                          ref={el => itemInputRefs.current['discountPercent'] = el}
                          type="number"
                          className="discount-input"
                          value={currentNewItem.discountPercent}
                          onChange={(e) => handleNewItemChange('discountPercent', e.target.value)}
                          onKeyDown={(e) => handleKeyDown(e, 'discountPercent')}
                          min="0"
                          max="100"
                        />
                        <span className="discount-type">%</span>
                      </div>
                    </div>
                    <div className="item-cell">
                      <input
                        type="number"
                        value={currentNewItem.discountedPrice}
                        readOnly
                        placeholder="D.Price"
                      />
                    </div>
                    <div className="item-cell">
                      <input
                        ref={el => itemInputRefs.current['gstPercent'] = el}
                        type="number"
                        value={currentNewItem.gstPercent}
                        onChange={(e) => handleNewItemChange('gstPercent', e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, 'gstPercent')}
                        placeholder="GST%"
                      />
                    </div>
                    <div className="item-cell">
                      <span>₹{currentNewItem.amount}</span>
                    </div>
                    <div className="item-cell">
                      <button
                        className="add-btn"
                        onClick={addItem}
                        disabled={!currentNewItem.name.trim()}
                      >
                        Add
                      </button>
                    </div>
                  </>
                )}
                
                {!showAllFields && (
                  <>
                    <div className="item-cell empty-cell"></div>
                    <div className="item-cell empty-cell"></div>
                    <div className="item-cell empty-cell"></div>
                    <div className="item-cell empty-cell"></div>
                    <div className="item-cell empty-cell"></div>
                    <div className="item-cell empty-cell"></div>
                    <div className="item-cell empty-cell"></div>
                    <div className="item-cell empty-cell"></div>
                    <div className="item-cell empty-cell"></div>
                    <div className="item-cell empty-cell"></div>
                    <div className="item-cell empty-cell"></div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="product-details-section">
            <div className="product-details">
              <span><strong>Manf.</strong> LABOR</span>
              <span><strong>Packing</strong> 1 Bottle of 15 Ml</span>
              <span><strong>Loc.</strong> -</span>
              <span><strong>LP</strong> ₹0</span>
              <span><strong>Content</strong> Paracetamol (100mg/ml)</span>
            </div>
          </div>

          <div className="summary-bar">
            <div className="summary-info">
              <span>{totals.totalQty} Qty • {totals.totalItems} Items • {totals.totalGst} GST • Net {totals.netTotal}</span>
            </div>
            <div className="help-icon">💚</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesReturn;