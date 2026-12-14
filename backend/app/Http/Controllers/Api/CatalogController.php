<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Supplier;

class CatalogController extends Controller
{
    public function categories()
    {
        return response()->json(Category::orderBy('name')->get());
    }

    public function suppliers()
    {
        return response()->json(Supplier::orderBy('name')->get());
    }
}
