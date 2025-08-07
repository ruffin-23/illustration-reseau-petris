
import React from 'react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="h-screen w-full flex items-center justify-center shadow-xl overflow-hidden flex-col">
        
        <div className='flex flex-col items-center justify-center'>
          <h1 className='text-gray-700 font-black text-4xl'>Restaurant</h1>
        </div>
        <div className='flex flex-col items-center justify-center'>
          <Link href="/commande" className='text-blue-500 hover:text-blue-700 bg-gray-200 px-4 py-2 rounded-md m-4 text-2xl font-bold'>Calcule RDP</Link>
        </div>
    </div>
  );
};

