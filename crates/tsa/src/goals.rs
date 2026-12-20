use oxc_ast_visit::{Visit, VisitMut, utf8_to_utf16::Utf8ToUtf16Converter};
use oxc_estree::{ESTree, JsonSafeString, Serializer, StructSerializer};
use oxc_parser::tsa::{TsaBody, TsaOpening};
use oxc_semantic::ScopeFlags;

use crate::serialize::Sequence;

macro_rules! tsa_body_goals {
    ($($goal:ident => $visit:ident),* $(,)?) => {
        pub(crate) fn visit_body<'a>(visitor: &mut impl Visit<'a>, body: &TsaBody<'a>) {
            match body {
                $(TsaBody::$goal(elements) => {
                    for element in elements {
                        visitor.$visit(element);
                    }
                })*
                TsaBody::ParamPattern(parameters) => visitor.visit_formal_parameters(parameters),
                TsaBody::TSEmptyBodyFunctionExpression(functions) => {
                    for function in functions {
                        visitor.visit_function(function, ScopeFlags::Function);
                    }
                }
                TsaBody::JSXOpeningElement(openings) => {
                    for opening in openings {
                        visitor.visit_jsx_opening_element(&opening.element);
                    }
                }
            }
        }

        pub(crate) fn convert_body(converter: &mut Utf8ToUtf16Converter<'_>, body: &mut TsaBody<'_>) {
            match body {
                $(TsaBody::$goal(elements) => {
                    for element in elements.iter_mut() {
                        converter.$visit(element);
                    }
                })*
                TsaBody::ParamPattern(parameters) => converter.visit_formal_parameters(parameters),
                TsaBody::TSEmptyBodyFunctionExpression(functions) => {
                    for function in functions.iter_mut() {
                        converter.visit_function(function, ScopeFlags::Function);
                    }
                }
                TsaBody::JSXOpeningElement(openings) => {
                    for opening in openings.iter_mut() {
                        converter.visit_jsx_opening_element(&mut opening.element);
                    }
                }
            }
        }

        pub(crate) fn serialize_body<S: StructSerializer>(state: &mut S, body: &TsaBody<'_>) {
            match body {
                $(TsaBody::$goal(elements) => state.serialize_field("body", elements),)*
                TsaBody::ParamPattern(parameters) => state.serialize_field("body", parameters),
                TsaBody::TSEmptyBodyFunctionExpression(functions) => {
                    state.serialize_field("body", functions);
                }
                TsaBody::JSXOpeningElement(openings) => {
                    state.serialize_field("body", &Sequence(openings, Opening));
                }
            }
        }
    };
}

tsa_body_goals!(
    Program => visit_program,
    Statement => visit_statement,
    Expression => visit_expression,
    TSType => visit_ts_type,
    ObjectPropertyKind => visit_object_property_kind,
    TSSignature => visit_ts_signature,
    ClassElement => visit_class_element,
    ImportSpecifier => visit_import_specifier,
    ExportSpecifier => visit_export_specifier,
    SwitchCase => visit_switch_case,
    TSEnumMember => visit_ts_enum_member,
    Argument => visit_argument,
    ArrayExpressionElement => visit_array_expression_element,
    Decorator => visit_decorator,
    BindingProperty => visit_binding_property,
    TSTupleElement => visit_ts_tuple_element,
    ImportAttribute => visit_import_attribute,
    TSTypeParameter => visit_ts_type_parameter,
    PropertyKey => visit_property_key,
    BindingPattern => visit_binding_pattern,
    ArrayPatternElement => visit_array_pattern_element,
    BindingRestElement => visit_binding_rest_element,
    ModuleExportName => visit_module_export_name,
    TSEnumMemberName => visit_ts_enum_member_name,
    TSTypeName => visit_ts_type_name,
    TSModuleReference => visit_ts_module_reference,
    TSTypePredicateName => visit_ts_type_predicate_name,
    TSTypeQueryExprName => visit_ts_type_query_expr_name,
    TSImportTypeQualifier => visit_ts_import_type_qualifier,
    AssignmentTarget => visit_assignment_target,
    AssignmentTargetMaybeDefault => visit_assignment_target_maybe_default,
    ArrayAssignmentTargetElement => visit_array_assignment_target_element,
    AssignmentTargetProperty => visit_assignment_target_property,
    AssignmentTargetRest => visit_assignment_target_rest,
    ForStatementInit => visit_for_statement_init,
    ForStatementLeft => visit_for_statement_left,
    ExportDefaultDeclarationKind => visit_export_default_declaration_kind,
    Directive => visit_directive,
    LabelIdentifier => visit_label_identifier,
    Super => visit_super,
    CatchClause => visit_catch_clause,
    FunctionBody => visit_function_body,
    ClassBody => visit_class_body,
    TSInterfaceBody => visit_ts_interface_body,
    TSEnumBody => visit_ts_enum_body,
    TSModuleBlock => visit_ts_module_block,
    TSTypeAnnotation => visit_ts_type_annotation,
    TSTypeParameterDeclaration => visit_ts_type_parameter_declaration,
    TSTypeParameterInstantiation => visit_ts_type_parameter_instantiation,
    TSClassImplements => visit_ts_class_implements,
    TSInterfaceHeritage => visit_ts_interface_heritage,
    TSIndexSignatureName => visit_ts_index_signature_name,
    TSThisParameter => visit_ts_this_parameter,
    TSTypePredicate => visit_ts_type,
    TSIntrinsicKeyword => visit_ts_type,
    ImportNamespaceSpecifier => visit_import_namespace_specifier,
    ImportDefaultSpecifier => visit_import_default_specifier,
    ImportDeclarationSpecifier => visit_import_declaration_specifier,
    VariableDeclarator => visit_variable_declarator,
    Hashbang => visit_hashbang,
    JSXElement => visit_jsx_element,
    JSXClosingElement => visit_jsx_closing_element,
    JSXFragment => visit_jsx_fragment,
    JSXOpeningFragment => visit_jsx_opening_fragment,
    JSXClosingFragment => visit_jsx_closing_fragment,
    JSXElementName => visit_jsx_element_name,
    JSXNamespacedName => visit_jsx_namespaced_name,
    JSXMemberExpression => visit_jsx_member_expression,
    JSXMemberExpressionObject => visit_jsx_member_expression_object,
    JSXExpressionContainer => visit_jsx_expression_container,
    JSXExpression => visit_jsx_expression,
    JSXEmptyExpression => visit_jsx_empty_expression,
    JSXAttributeItem => visit_jsx_attribute_item,
    JSXAttribute => visit_jsx_attribute,
    JSXSpreadAttribute => visit_jsx_spread_attribute,
    JSXAttributeName => visit_jsx_attribute_name,
    JSXAttributeValue => visit_jsx_attribute_value,
    JSXIdentifier => visit_jsx_identifier,
    JSXSpreadChild => visit_jsx_spread_child,
    JSXText => visit_jsx_text,
    JSXChild => visit_jsx_child,
    TemplateElement => visit_template_element,
);

struct Opening<'a, 'b>(&'b TsaOpening<'a>);

impl ESTree for Opening<'_, '_> {
    fn serialize<S: Serializer>(&self, serializer: S) {
        let element = &self.0.element;
        let mut state = serializer.serialize_struct();
        state.serialize_field("type", &JsonSafeString("JSXOpeningElement"));
        state.serialize_field("name", &element.name);
        state.serialize_ts_field("typeArguments", &element.type_arguments);
        state.serialize_field("attributes", &element.attributes);
        state.serialize_field("selfClosing", &self.0.self_closing);
        state.serialize_span(element.span);
        state.end();
    }
}
